//! The lessons, voices and pages. Some are inside the app; newer ones come as small packs that a job on GitHub makes and tests whenever
//! the website has something new (see .github/workflows/lessons.yml). The app loads a pack by itself, checks it, and shows it at the next good moment.
//! Every file is known by the name of its content (a hash), so only what is really new is loaded, and a set of lessons is either complete or not used at all.
use crate::{data::write_safe, net};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::{BTreeMap, HashMap, HashSet},
    fs::{self, File, OpenOptions},
    io::{self, Read, Write},
    path::{Path, PathBuf},
    sync::{atomic::{AtomicBool, Ordering::SeqCst}, Arc, Mutex, OnceLock, RwLock},
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager};

include!(concat!(env!("OUT_DIR"), "/lessons.rs"));
/// goes up when the pages need something new from the program; then older apps keep the lessons they have and ask for a new version of the app
pub const API: u32 = 1;
const LOOK: u64 = 6 * 3600;
const AGAIN: u64 = 600;
const SMALL: u64 = 1_500_000; // so much may come over mobile data without asking
const RESERVE: u64 = 60_000_000;
const MAGIC: &[u8; 8] = b"HEPACK1\n";

type Place = (usize, u64, u64); // which file (0 = the one of the app itself), from where, how many bytes
static INDEX: &[(&str, u64, u64, &str)] = include!(concat!(env!("OUT_DIR"), "/index.rs"));

// ---------- the pack of the app itself ----------
#[cfg(not(beside))]
fn own(at: u64, n: u64) -> io::Result<Vec<u8>> { static PACK: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/lessons.pack")); Ok(PACK[at as usize..(at + n) as usize].to_vec()) }
#[cfg(beside)]
fn own(at: u64, n: u64) -> io::Result<Vec<u8>> {
    static F: OnceLock<Option<(File, u64)>> = OnceLock::new();
    let (f, from) = F.get_or_init(beside).as_ref().ok_or_else(|| io::Error::new(io::ErrorKind::NotFound, "lessons.pack"))?;
    read_at(f, from + at, n)
}
#[cfg(target_os = "macos")]
fn beside() -> Option<(File, u64)> {
    let p = std::env::current_exe().ok()?.parent()?.parent()?.join("Resources/lessons.pack");
    File::open(p).or_else(|_| File::open(concat!(env!("CARGO_MANIFEST_DIR"), "/gen/pack/lessons.pack"))).ok().map(|f| (f, 0)) // the second one is for tests without an .app folder
}
#[cfg(target_os = "android")]
fn beside() -> Option<(File, u64)> { let p = place()?; Some((File::open(p.lines().next()?).ok()?, p.lines().nth(1)?.parse().ok()?)) }
/// written by MainActivity at every start: the installed file, where the pack begins in it, and "store" if Google Play has installed it
#[cfg(target_os = "android")]
pub fn place() -> Option<String> { fs::read_to_string(HOME.get()?.join("lessons.place")).ok() }
#[cfg(target_os = "android")]
static HOME: OnceLock<PathBuf> = OnceLock::new();
fn read_at(f: &File, at: u64, n: u64) -> io::Result<Vec<u8>> {
    let mut v = vec![0; n as usize];
    #[cfg(unix)]
    std::os::unix::fs::FileExt::read_exact_at(f, &mut v, at)?;
    #[cfg(windows)]
    { let mut k = 0; while k < v.len() { match std::os::windows::fs::FileExt::seek_read(f, &mut v[k..], at + k as u64)? { 0 => return Err(io::ErrorKind::UnexpectedEof.into()), m => k += m } } }
    Ok(v)
}

// ---------- the set of lessons in use ----------
struct Set { files: HashMap<String, Place>, packs: Vec<File> }
static NOW: RwLock<Option<Arc<Set>>> = RwLock::new(None); // None = the lessons of the app itself
fn find(path: &str) -> Option<(Option<Arc<Set>>, Place)> {
    let now = NOW.read().unwrap().clone();
    match now {
        Some(s) => { let p = *s.files.get(path)?; Some((Some(s), p)) }
        None => { let i = INDEX.binary_search_by(|e| e.0.cmp(path)).ok()?; Some((None, (0, INDEX[i].1, INDEX[i].2))) }
    }
}
pub fn has(path: &str) -> bool { find(path).is_some() }
pub fn size(path: &str) -> Option<u64> { find(path).map(|f| f.1 .2) }
pub fn part(path: &str, at: u64, n: u64) -> io::Result<Vec<u8>> {
    let (s, (k, from, len)) = find(path).ok_or(io::ErrorKind::NotFound)?;
    if at + n > len { return Err(io::ErrorKind::UnexpectedEof.into()); }
    if k == 0 { own(from + at, n) } else { read_at(&s.unwrap().packs[k - 1], from + at, n) }
}
pub fn read(path: &str) -> Option<Vec<u8>> { let n = size(path)?; part(path, 0, n).ok() }

fn secs() -> u64 { SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs()) }
/// a pack: 8 letters, the length of its list, the list {hash: [from, bytes]}, then the files
fn head(f: &File) -> io::Result<(BTreeMap<String, (u64, u64)>, u64)> {
    let bad = || io::Error::new(io::ErrorKind::InvalidData, "not a pack");
    let a = read_at(f, 0, 12)?;
    if &a[..8] != MAGIC { return Err(bad()); }
    let n = u32::from_le_bytes(a[8..12].try_into().unwrap()) as u64;
    let l: BTreeMap<String, (u64, u64)> = serde_json::from_slice(&read_at(f, 12, n)?).map_err(|_| bad())?;
    let (from, len) = (12 + n, f.metadata()?.len());
    if l.values().any(|(a, b)| from + a + b > len) { return Err(bad()); }
    Ok((l, from))
}
fn b3_of(p: &Path) -> io::Result<String> { let mut h = blake3::Hasher::new(); io::copy(&mut File::open(p)?, &mut h)?; Ok(h.finalize().to_hex().to_string()) }
fn own_hashes() -> &'static HashMap<&'static str, (u64, u64)> { static H: OnceLock<HashMap<&str, (u64, u64)>> = OnceLock::new(); H.get_or_init(|| INDEX.iter().map(|e| (e.3, (e.1, e.2))).collect()) }

#[derive(Deserialize)]
struct List { n: u32, day: String, #[serde(default)] packs: Vec<Pack>, files: HashMap<String, (String, usize)> } // a file: its hash and the number of the pack it is in (0 = every app has it)
#[derive(Deserialize, Clone)]
struct Pack { name: String, size: u64, b3: String }

#[derive(Serialize, Deserialize, Clone)]
#[serde(default)]
struct Kept { auto: bool, active: u32, day: String, ok: bool, tries: u32, prev: u32, prev_day: String, next: u32, next_day: String, bad: Vec<u32>, looked: u64, app_tries: u32, news: Value, fail: u32 }
impl Default for Kept { fn default() -> Self { Self { auto: true, active: 0, day: String::new(), ok: true, tries: 0, prev: 0, prev_day: String::new(), next: 0, next_day: String::new(), bad: vec![], looked: 0, app_tries: 0, news: Value::Null, fail: 0 } } }
#[derive(Default)]
struct Inner { kept: Kept, state: &'static str, got: u64, size: u64, failed: u64, app: Value, app_file: Option<PathBuf>, later: bool }
pub struct Content { app: AppHandle, dir: PathBuf, inner: Mutex<Inner>, busy: AtomicBool }

#[derive(Debug)]
enum Stop { Offline(String), Mobile(u64), Full(u64), NeedApp, Wrong(String) }

impl Content {
    pub fn open(app: AppHandle, dir: &Path) -> Arc<Self> {
        #[cfg(target_os = "android")]
        let _ = HOME.set(app.path().app_local_data_dir().unwrap_or(dir.to_path_buf()));
        let dir = dir.join("lessons");
        let _ = fs::create_dir_all(&dir);
        #[cfg(target_os = "ios")]
        crate::apple::no_backup(&dir);
        let kept: Kept = fs::read(dir.join("lessons.json")).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_default();
        let me = Arc::new(Self { app, dir, inner: Mutex::new(Inner { kept, state: "idle", ..Default::default() }), busy: AtomicBool::new(false) });
        me.start();
        let t = me.clone();
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_secs(if cfg!(feature = "selftest") { 1 } else { 6 }));
            let news = t.inner.lock().unwrap().kept.news.clone();
            t.app_news(&news, false); // known from the last look
            loop {
                let due = { let g = t.inner.lock().unwrap(); g.kept.auto && if g.failed > 0 { secs().saturating_sub(g.failed) > AGAIN } else { secs().saturating_sub(g.kept.looked) > LOOK } };
                if due || (cfg!(feature = "selftest") && t.inner.lock().unwrap().kept.looked == 0) { t.look(false); if let Some(v) = t.app.state::<crate::App>().videos.get() { v.news(); } }
                std::thread::sleep(Duration::from_secs(60));
            }
        });
        me
    }
    fn save(&self, g: &Inner) { if let Ok(b) = serde_json::to_vec(&g.kept) { let _ = write_safe(&self.dir.join("lessons.json"), &b); } }
    /// which lessons are shown from now on
    fn start(self: &Arc<Self>) {
        let mut g = self.inner.lock().unwrap();
        let k = &mut g.kept;
        if k.next > k.active.max(BUILT) { Self::step(k); } else { k.next = 0; }
        if k.active <= BUILT { *k = Kept { auto: k.auto, looked: k.looked, app_tries: k.app_tries, news: k.news.take(), fail: k.fail, bad: k.bad.iter().copied().filter(|n| *n > BUILT).collect(), ..Default::default() }; } // the app itself is newer now
        if k.active > 0 && !k.ok { k.tries += 1; if k.tries > 2 { Self::back(k); } }
        while k.active > 0 {
            match self.load(k.active) { Ok(s) => { *NOW.write().unwrap() = Some(Arc::new(s)); break } Err(e) => { log::warn!("lessons {}: {e}", k.active); Self::back(k); } }
        }
        let watch = k.active > 0 && !k.ok;
        self.save(&g);
        drop(g);
        self.clean();
        if watch { self.watch(); }
    }
    fn step(k: &mut Kept) { if k.ok { k.prev = k.active; k.prev_day = std::mem::take(&mut k.day); } k.active = k.next; k.day = std::mem::take(&mut k.next_day); k.next = 0; k.ok = false; k.tries = 0; }
    /// these lessons do not work here: never again, and back to the ones before
    fn back(k: &mut Kept) { k.bad.push(k.active); Self::down(k); }
    fn down(k: &mut Kept) { k.active = if k.prev > BUILT && !k.bad.contains(&k.prev) { k.prev } else { 0 }; k.day = std::mem::take(&mut k.prev_day); k.prev = 0; k.ok = true; k.tries = 0; }
    fn load(&self, n: u32) -> Result<Set, String> {
        let list: List = serde_json::from_slice(&fs::read(self.dir.join(format!("{n}.json"))).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
        let (mut packs, mut where_): (Vec<File>, HashMap<String, Place>) = (vec![], own_hashes().iter().map(|(h, p)| (h.to_string(), (0, p.0, p.1))).collect());
        for p in self.packs() {
            let Ok(f) = File::open(&p) else { continue };
            let Ok((l, from)) = head(&f) else { let _ = fs::remove_file(&p); continue };
            packs.push(f);
            for (h, (at, n)) in l { where_.entry(h).or_insert((packs.len(), from + at, n)); }
        }
        let files = list.files.into_iter().map(|(path, (h, _))| where_.get(&h).map(|p| (path.clone(), *p)).ok_or(format!("{path} is missing"))).collect::<Result<HashMap<_, _>, _>>()?;
        for f in ["/index.html", "/app.js", "/_app/native.js"] { if !files.contains_key(f) { return Err(format!("{f} is missing")); } }
        Ok(Set { files, packs })
    }
    fn packs(&self) -> Vec<PathBuf> { let mut l: Vec<_> = fs::read_dir(&self.dir).map(|d| d.flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|e| e == "pack")).collect()).unwrap_or_default(); l.sort(); l }
    /// throws away what no set of lessons needs any more
    fn clean(&self) {
        let g = self.inner.lock().unwrap();
        if !g.kept.ok { return; }
        let keep: Vec<u32> = [g.kept.active, g.kept.next].into_iter().filter(|n| *n > 0).collect();
        let need: HashSet<String> = keep.iter().filter_map(|n| fs::read(self.dir.join(format!("{n}.json"))).ok().and_then(|b| serde_json::from_slice::<List>(&b).ok())).flat_map(|l| l.files.into_values().map(|f| f.0)).collect();
        for e in fs::read_dir(&self.dir).map(|d| d.flatten().collect::<Vec<_>>()).unwrap_or_default() {
            let n = e.file_name().to_string_lossy().to_string();
            let old = if let Some(x) = n.strip_suffix(".json") { x.parse::<u32>().is_ok_and(|x| !keep.contains(&x)) } else if n.ends_with(".pack") { File::open(e.path()).ok().and_then(|f| head(&f).ok()).is_none_or(|(l, _)| !l.keys().any(|h| need.contains(h) && !own_hashes().contains_key(h.as_str()))) } else { false };
            if old { let _ = fs::remove_file(e.path()); } // on Windows a file in use stays until the next start
        }
    }
    /// new lessons must report within some seconds that they are running, otherwise the ones before come back
    fn watch(self: &Arc<Self>) {
        let me = self.clone();
        std::thread::spawn(move || {
            let n = me.inner.lock().unwrap().kept.active;
            for _ in 0..90 { std::thread::sleep(Duration::from_millis(500)); let g = me.inner.lock().unwrap(); if g.kept.ok || g.kept.active != n { return; } }
            me.take_back();
        });
    }
    /// the page itself says that something is broken, or it says nothing for too long
    /// The first time it may only have been an unlucky moment (the app was closed while it changed over): these lessons get a second chance at the next start.
    fn strike(k: &mut Kept) -> bool {
        let (n, day) = (k.active, k.day.clone());
        if k.fail == n { Self::back(k); return false; }
        Self::down(k);
        k.fail = n;
        if k.next < n { k.next = n; k.next_day = day; }
        k.next == n
    }
    pub fn take_back(&self) {
        {
            let mut g = self.inner.lock().unwrap();
            if g.kept.ok || g.kept.active == 0 { return; }
            log::warn!("lessons {} do not run", g.kept.active);
            g.later = Self::strike(&mut g.kept);
            self.save(&g);
            let a = g.kept.active;
            *NOW.write().unwrap() = if a > 0 { self.load(a).ok().map(Arc::new) } else { None };
        }
        self.reload();
    }
    fn reload(&self) { if let Some(w) = self.app.get_webview_window("main") { let _ = w.eval("location.reload()"); } }
    /// the page says: everything is running
    pub fn ok(&self) { let done = { let mut g = self.inner.lock().unwrap(); let d = !g.kept.ok; g.kept.ok = true; g.kept.tries = 0; if d { self.save(&g); } d }; if done { self.clean(); } }
    /// new lessons are complete and the page has a quiet moment: change over. The page then loads itself again.
    pub fn apply(self: &Arc<Self>) -> bool {
        let mut g = self.inner.lock().unwrap();
        if g.kept.next == 0 || g.later { return false; }
        let set = match self.load(g.kept.next) { Ok(s) => s, Err(e) => { log::warn!("{e}"); let n = g.kept.next; g.kept.bad.push(n); g.kept.next = 0; g.state = "idle"; self.save(&g); return false } };
        Self::step(&mut g.kept);
        g.state = "idle";
        *NOW.write().unwrap() = Some(Arc::new(set));
        self.save(&g);
        drop(g);
        self.watch();
        true
    }
    pub fn auto(&self, on: bool) { let mut g = self.inner.lock().unwrap(); g.kept.auto = on; self.save(&g); }
    pub fn state(&self) -> Value { self.state_of(&self.inner.lock().unwrap()) }
    fn state_of(&self, g: &Inner) -> Value {
        json!({ "n": g.kept.active.max(BUILT), "day": if g.kept.active > 0 { g.kept.day.as_str() } else { BUILT_DAY }, "state": g.state, "got": g.got, "size": g.size, "looked": g.kept.looked, "auto": g.kept.auto, "ready": g.kept.next > 0 && !g.later, "again": g.later, "bad": g.kept.bad, "ok": g.kept.ok,
            "app": g.app, "appReady": g.app_file.is_some() })
    }
    fn tell(&self, g: &Inner) { let js = format!("window.HE&&HE.onLessons&&HE.onLessons({})", self.state_of(g)); if let Some(w) = self.app.get_webview_window("main") { let _ = w.eval(js); } }

    /// asks whether there are new lessons (and a new version of the app), and loads them
    pub fn look(&self, mobile: bool) -> Value {
        if net::lessons().is_none() || self.busy.swap(true, SeqCst) { return self.state(); }
        { let mut g = self.inner.lock().unwrap(); g.state = "looking"; self.tell(&g); }
        let r = self.fetch(mobile);
        let mut g = self.inner.lock().unwrap();
        g.failed = 0;
        g.state = match r {
            Ok(()) => { g.kept.looked = secs(); if g.kept.next > 0 && !g.later { "ready" } else { "idle" } }
            Err(Stop::Offline(e)) => { log::info!("lessons: {e}"); g.failed = secs(); "offline" }
            Err(Stop::Mobile(n)) => { g.size = n; g.failed = secs(); "mobile" }
            Err(Stop::Full(n)) => { g.size = n; g.kept.looked = secs(); "full" }
            Err(Stop::NeedApp) => { g.kept.looked = secs(); "needapp" }
            Err(Stop::Wrong(e)) => { log::warn!("lessons: {e}"); g.kept.looked = secs(); "idle" }
        };
        self.save(&g);
        self.tell(&g);
        let v = self.state_of(&g);
        drop(g);
        self.busy.store(false, SeqCst);
        v
    }
    fn fetch(&self, mobile: bool) -> Result<(), Stop> {
        let Some(from) = net::lessons() else { return Ok(()) };
        let off = Stop::Offline;
        let latest: Value = serde_json::from_slice(&net::get(&format!("{from}/latest.json"), 1_000_000).map_err(off)?).map_err(|_| Stop::Offline("latest.json".into()))?;
        self.inner.lock().unwrap().kept.news = latest["app"].clone();
        self.app_news(&latest["app"], mobile);
        let n = latest["n"].as_u64().unwrap_or(0) as u32;
        { let g = self.inner.lock().unwrap(); if n <= g.kept.active.max(BUILT).max(g.kept.next) || g.kept.bad.contains(&n) { return Ok(()); } }
        if latest["api"].as_u64().unwrap_or(0) as u32 > API { return Err(Stop::NeedApp); }
        let (note, right) = (self.dir.join("list.part"), |t: &[u8]| blake3::hash(t).to_hex().as_str() == latest["b3"].as_str().unwrap_or(""));
        let text = match fs::read(&note).ok().filter(|t| right(t)) { Some(t) => t, None => { let t = net::get(&format!("{from}/{}", latest["index"].as_str().unwrap_or("")), 30_000_000).map_err(off)?; if !right(&t) { return Err(Stop::Offline("the list is changing right now".into())); } let _ = write_safe(&note, &t); t } };
        let list: List = serde_json::from_slice(&text).map_err(|e| Stop::Wrong(e.to_string()))?;
        if list.n != n { return Err(Stop::Wrong("another number".into())); }
        // what is missing here, and in which packs is it?
        let mut here: HashSet<String> = own_hashes().keys().map(|h| h.to_string()).collect();
        let mut names = HashSet::new();
        for p in self.packs() { if let Some((l, _)) = File::open(&p).ok().and_then(|f| head(&f).ok()) { here.extend(l.into_keys()); names.insert(p.file_name().unwrap().to_string_lossy().to_string()); } else { let _ = fs::remove_file(&p); } }
        let mut want: Vec<usize> = vec![];
        for (path, (h, k)) in &list.files { if !here.contains(h) { if *k == 0 || *k > list.packs.len() { log::warn!("{path} is in no pack"); return Err(Stop::NeedApp); } if !want.contains(k) { want.push(*k); } } }
        want.sort();
        let want: Vec<Pack> = want.into_iter().map(|k| list.packs[k - 1].clone()).filter(|p| !names.contains(&p.name)).collect();
        if want.iter().any(|p| !p.name.ends_with(".pack") || !p.name.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-' || c == b'.')) { return Err(Stop::Wrong("name".into())); }
        let part = |p: &Pack| self.dir.join(format!("{}.part", p.name));
        let left: u64 = want.iter().map(|p| p.size.saturating_sub(fs::metadata(part(p)).map_or(0, |m| m.len()))).sum();
        if left > SMALL && !mobile && net::metered(&self.app) == Some(true) { return Err(Stop::Mobile(left)); }
        if fs4::available_space(&self.dir).unwrap_or(u64::MAX) < left + RESERVE { return Err(Stop::Full(left)); }
        { let mut g = self.inner.lock().unwrap(); g.state = "loading"; g.size = want.iter().map(|p| p.size).sum(); g.got = g.size - left; self.tell(&g); }
        for p in &want { self.file(&format!("{from}/{}", p.name), &part(p), p.size, &p.b3)?; fs::rename(part(p), self.dir.join(&p.name)).map_err(|e| Stop::Wrong(e.to_string()))?; }
        write_safe(&self.dir.join(format!("{n}.json")), &text).map_err(|e| Stop::Wrong(e.to_string()))?;
        self.load(n).map_err(Stop::Wrong)?; // everything there?
        let mut g = self.inner.lock().unwrap();
        g.kept.next = n;
        g.later = false;
        g.kept.next_day = list.day;
        self.save(&g);
        let _ = fs::remove_file(note);
        Ok(())
    }
    /// one file, going on where it stopped last time; it counts only when it is exactly the announced one
    fn file(&self, url: &str, part: &Path, size: u64, b3: &str) -> Result<(), Stop> {
        let off = |e: String| Stop::Offline(e);
        for round in 0..2 {
            let mut at = fs::metadata(part).map_or(0, |m| m.len());
            if at > size || round == 1 { let _ = fs::remove_file(part); at = 0; }
            if at < size {
                let mut r = net::open(url, at).map_err(off)?;
                let code = r.status().as_u16();
                if code == 200 { at = 0; } else if code != 206 { return Err(Stop::Offline(format!("answer {code}: {url}"))); }
                let mut out = OpenOptions::new().create(true).write(true).truncate(at == 0).append(at > 0).open(part).map_err(|e| Stop::Wrong(e.to_string()))?;
                let (mut body, mut buf, mut told) = (r.body_mut().with_config().limit(2_000_000_000).reader(), vec![0u8; 64 * 1024], Instant::now());
                loop {
                    let n = body.read(&mut buf).map_err(|e| Stop::Offline(e.to_string()))?;
                    if n == 0 { break; }
                    out.write_all(&buf[..n]).map_err(|_| Stop::Full(size))?;
                    let mut g = self.inner.lock().unwrap();
                    g.got += n as u64;
                    if told.elapsed() > Duration::from_millis(500) { told = Instant::now(); self.tell(&g); }
                }
                out.sync_all().map_err(|_| Stop::Full(size))?;
            }
            let len = fs::metadata(part).map_or(0, |m| m.len());
            if len == size && b3_of(part).map_err(|e| Stop::Wrong(e.to_string()))? == b3 { return Ok(()); }
            if len < size { return Err(Stop::Offline("the connection ended early".into())); }
        }
        let _ = fs::remove_file(part);
        Err(Stop::Wrong(format!("{url} is not what was announced")))
    }

    // ---------- a new version of the app itself ----------
    fn app_news(&self, a: &Value, mobile: bool) {
        let v = a["version"].as_str().unwrap_or("");
        let dir = self.dir.with_file_name("update");
        if !crate::update::newer(v, crate::update::VERSION) { let _ = fs::remove_dir_all(dir); let mut g = self.inner.lock().unwrap(); g.app = Value::Null; g.app_file = None; if g.kept.app_tries > 0 { g.kept.app_tries = 0; self.save(&g); } return; }
        let Some(mut news) = crate::update::for_this_device(a) else { return };
        news["version"] = v.into();
        let (url, size, b3) = (news["url"].as_str().unwrap_or("").to_string(), news["size"].as_u64().unwrap_or(0), news["b3"].as_str().unwrap_or("").to_string());
        let (tries, auto) = { let mut g = self.inner.lock().unwrap(); g.app = news.clone(); self.tell(&g); (g.kept.app_tries, g.kept.auto) };
        if news["self"] != true || !auto || tries > 2 || b3.len() != 64 || self.inner.lock().unwrap().app_file.is_some() { return; }
        if !mobile && net::metered(&self.app) == Some(true) { return; }
        let file = dir.join(format!("{v}-{}", url.rsplit('/').next().unwrap_or("setup")));
        let part = dir.join("part");
        let _ = fs::create_dir_all(&dir);
        if !(file.exists() && b3_of(&file).is_ok_and(|h| h == b3)) { match self.file(&url, &part, size, &b3) { Ok(()) => { if fs::rename(&part, &file).is_err() { return; } } Err(e) => { log::info!("new version: {e:?}"); return } } }
        let mut g = self.inner.lock().unwrap();
        g.app_file = Some(file);
        self.tell(&g);
    }
    /// installs the new version that is already here. At the end of the app, or at once when the person asks for it.
    pub fn install(&self, again: bool) -> bool {
        let f = { let mut g = self.inner.lock().unwrap(); let f = g.app_file.take(); if f.is_some() { g.kept.app_tries += 1; self.save(&g); } f };
        f.is_some_and(|f| crate::update::run(&f, again).inspect_err(|e| log::warn!("update: {e}")).is_ok())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn own_pack_is_right() {
        assert!(INDEX.windows(2).all(|w| w[0].0 < w[1].0));
        for p in ["/index.html", "/app.js", "/_app/native.js", "/audio/manifest.json"] { let d = read(p).unwrap(); let i = INDEX.binary_search_by(|e| e.0.cmp(p)).unwrap(); assert_eq!(&blake3::hash(&d).to_hex()[..20], INDEX[i].3, "{p}"); }
        assert!(part("/index.html", size("/index.html").unwrap(), 1).is_err());
        assert!(read("/nothing").is_none());
    }
    #[test]
    fn steps_and_back() {
        let mut k = Kept { active: BUILT + 1, next: BUILT + 2, ..Default::default() };
        Content::step(&mut k);
        assert_eq!((k.active, k.prev, k.ok), (BUILT + 2, BUILT + 1, false));
        Content::back(&mut k);
        assert_eq!((k.active, k.prev, k.ok, k.bad.clone()), (BUILT + 1, 0, true, vec![BUILT + 2]));
        // the first failure is forgiven once, at the next start; the second one is not
        k.next = BUILT + 4;
        Content::step(&mut k);
        assert!(Content::strike(&mut k));
        assert_eq!((k.active, k.next, k.ok), (BUILT + 1, BUILT + 4, true));
        Content::step(&mut k);
        assert!(!Content::strike(&mut k));
        assert_eq!((k.active, k.next), (BUILT + 1, 0));
        assert!(k.bad.contains(&(BUILT + 4)));
        k.next = BUILT + 3;
        Content::step(&mut k);
        k.prev = 0;
        Content::back(&mut k);
        assert_eq!(k.active, 0);
    }
}
