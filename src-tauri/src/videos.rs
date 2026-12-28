//! Lesson videos: the list from the website, and a downloader that can pause, go on after a lost connection and check every file.
use crate::{content, data::write_safe, net};
use base64::{engine::general_purpose::STANDARD, Engine};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::{BTreeMap, BTreeSet, VecDeque},
    fs::{self, File, OpenOptions},
    io::{Read, Write},
    path::{Path, PathBuf},
    sync::{atomic::{AtomicBool, Ordering}, Arc, Condvar, Mutex},
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager};

const RESERVE: u64 = 200_000_000; // always leave this much space free on the device
const WEEK: u64 = 7 * 86400;

#[derive(Serialize, Deserialize, Clone, Default, Debug, PartialEq)]
pub struct Have { size: u64, tag: String }
/// what is remembered between two starts of the app
#[derive(Serialize, Deserialize, Default)]
#[serde(default)]
struct Kept { have: BTreeMap<String, Have>, sizes: BTreeMap<String, u64>, auto: bool, mobile: bool, paused: bool, skip: BTreeSet<String>, looked: u64, compared: u64 }
#[derive(Clone, Debug)]
struct Item { file: String, id: String, long: bool, guess: u64 }
#[derive(Default)]
struct Inner { kept: Kept, items: Vec<Item>, queue: VecDeque<String>, state: &'static str, now: Option<(String, u64, u64)>, speed: f64, failed: BTreeMap<String, String>, stop: bool, cut: bool, again: bool, seq: u64 }
pub struct Videos { app: AppHandle, dir: PathBuf, site: PathBuf, inner: Mutex<Inner>, wake: Condvar, extras: AtomicBool }

#[derive(Debug)]
pub enum Trouble { Paused, Offline(String), Full, Damaged(String), Gone }

fn secs() -> u64 { SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs()) }
/// the tag the website's host gives a file: BLAKE3 of its base64 text and its ending, first 32 digits. So every download can be proved right.
pub fn tag_of(path: &Path) -> std::io::Result<String> {
    let mut f = File::open(path)?;
    let (mut h, mut buf) = (blake3::Hasher::new(), vec![0u8; 3 * 256 * 1024]);
    loop {
        let mut n = 0;
        while n < buf.len() { match f.read(&mut buf[n..])? { 0 => break, k => n += k } }
        if n == 0 { break; }
        h.update(STANDARD.encode(&buf[..n]).as_bytes());
        if n < buf.len() { break; }
    }
    h.update(path.file_name().and_then(|n| n.to_str()).map(|n| n.trim_end_matches(".part")).and_then(|n| n.rsplit_once('.')).map_or("", |x| x.1).as_bytes());
    Ok(h.finalize().to_hex()[..32].to_string())
}
/// an mp4 is whole when its boxes follow each other exactly to the end and the index (moov) is there
pub fn mp4_whole(path: &Path) -> bool {
    use std::io::{Seek, SeekFrom};
    let (Ok(mut f), Ok(m)) = (File::open(path), fs::metadata(path)) else { return false };
    let (mut at, mut moov) = (0u64, false);
    while at + 8 <= m.len() {
        let mut b = [0u8; 16];
        if f.seek(SeekFrom::Start(at)).is_err() || f.read_exact(&mut b[..8]).is_err() { return false; }
        let mut n = u32::from_be_bytes(b[..4].try_into().unwrap()) as u64;
        if n == 1 { if f.read_exact(&mut b[8..]).is_err() { return false; } n = u64::from_be_bytes(b[8..].try_into().unwrap()); }
        if n < 8 { return false; }
        moov |= &b[4..8] == b"moov";
        at += n;
    }
    moov && at == m.len()
}
fn json_of(bytes: &[u8]) -> Value { serde_json::from_slice(bytes).unwrap_or(Value::Null) }
fn name_ok(n: &str) -> bool { !n.is_empty() && n.len() < 40 && n.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-' || c == b'_') }
fn full_disk(e: &std::io::Error) -> bool { matches!(e.raw_os_error(), Some(28) | Some(112) | Some(39) | Some(122)) || e.kind() == std::io::ErrorKind::StorageFull }

impl Videos {
    pub fn new(app: AppHandle, dir: &Path) -> Arc<Self> {
        let (videos, site) = (dir.join("videos"), dir.join("site"));
        let _ = fs::create_dir_all(&videos);
        let _ = fs::create_dir_all(&site);
        #[cfg(target_os = "ios")]
        crate::apple::no_backup(&videos);
        let kept: Kept = fs::read(videos.join("videos.json")).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_default();
        let me = Arc::new(Self { app, dir: videos, site, inner: Mutex::new(Inner { kept, state: "idle", ..Default::default() }), wake: Condvar::new(), extras: AtomicBool::new(false) });
        {
            let mut g = me.inner.lock().unwrap();
            // only files that are really there, with the right length, count
            let dir = me.dir.clone();
            g.kept.have.retain(|n, h| fs::metadata(dir.join(n)).is_ok_and(|m| m.len() == h.size));
        }
        me.list();
        let t = me.clone();
        std::thread::spawn(move || t.work());
        me
    }
    pub fn dirs(&self) -> (PathBuf, PathBuf) { (self.site.clone(), self.dir.clone()) }
    pub fn free(&self) -> u64 {
        #[cfg(feature = "selftest")]
        if let Some(n) = crate::selftest::free() { return n; }
        fs4::available_space(&self.dir).unwrap_or(0)
    }
    fn save(&self, g: &Inner) { if let Ok(b) = serde_json::to_vec(&g.kept) { let _ = write_safe(&self.dir.join("videos.json"), &b); } }
    fn text(&self, name: &str) -> Vec<u8> { fs::read(self.site.join(name)).ok().or_else(|| content::read(&format!("/video/{name}"))).unwrap_or_default() }

    /// reads the lists: the newest from the website if there is one, else those packed in the app
    fn list(&self) {
        let (short, long, sizes) = (json_of(&self.text("list.json")), json_of(&self.text("full.json")), json_of(&content::read("/video/sizes.json").unwrap_or_default()));
        let mut g = self.inner.lock().unwrap();
        let mut items = vec![];
        let mut add = |id: &str, dur: f64, long: bool, rate: f64| {
            if !name_ok(id) { return; }
            let file = format!("{id}.mp4");
            let guess = g.kept.sizes.get(&file).copied().or_else(|| sizes[&file].as_u64()).unwrap_or((dur * rate) as u64);
            items.push(Item { file, id: id.into(), long, guess });
        };
        if let Some(o) = short["ids"].as_object() { for (id, d) in o { add(id, d.as_f64().unwrap_or(36.0), false, 262_000.0) } }
        if let Some(a) = long.as_array() { for v in a { add(v["id"].as_str().unwrap_or(""), v["dur"].as_f64().unwrap_or(400.0), true, 52_000.0) } }
        g.items = items;
    }
    /// asks the website for the newest lists; small files (cover, subtitles) of lessons that are newer than this app come along
    pub fn refresh(self: &Arc<Self>) -> Result<(), String> {
        let short = net::small("/video/list.json", "json")?;
        if json_of(&short)["ids"].as_object().is_none_or(|o| o.is_empty()) { return Err("empty list".into()); }
        write_safe(&self.site.join("list.json"), &short).map_err(|e| e.to_string())?;
        if let Ok(long) = net::small("/video/full.json", "json") { if json_of(&long).is_array() { write_safe(&self.site.join("full.json"), &long).map_err(|e| e.to_string())?; } }
        self.list();
        { let mut g = self.inner.lock().unwrap(); g.kept.looked = secs(); self.save(&g); }
        let me = self.clone();
        if !self.extras.swap(true, Ordering::SeqCst) { std::thread::spawn(move || { me.small_files(); me.extras.store(false, Ordering::SeqCst); }); } // the videos need not wait for these
        Ok(())
    }
    /// from time to time while the app stays open: new videos on the website come by themselves, if all videos were wanted
    pub fn news(self: &Arc<Self>) {
        if self.refresh().is_err() { return; }
        let (auto, mobile) = { let mut g = self.inner.lock().unwrap(); self.tell(&mut g); (g.kept.auto && !g.kept.paused && !g.stop && g.queue.is_empty(), g.kept.mobile) };
        if auto { self.start(&[], mobile, false); }
    }
    /// covers and subtitles of lessons that are newer than this app
    fn small_files(&self) {
        let langs: Vec<String> = json_of(&self.text("list.json"))["langs"].as_array().map(|a| a.iter().filter_map(|l| l[0].as_str().map(String::from)).filter(|l| name_ok(l)).collect()).unwrap_or_default();
        let ids: Vec<String> = self.inner.lock().unwrap().items.iter().map(|i| i.id.clone()).collect();
        let mut missed = 0;
        for id in ids {
            let mut names = vec![format!("{id}.jpg")];
            names.extend(langs.iter().map(|l| format!("{id}.{l}.vtt")));
            for n in names { if !content::has(&format!("/video/{n}")) && !self.site.join(&n).exists() && !self.small_file(&n) { missed += 1; if missed > 9 { return; } } } // no internet: next time
        }
    }
    /// one cover or subtitle file; also used when a page asks for one that has not come yet
    pub fn small_file(&self, name: &str) -> bool {
        let Some((id, kind)) = name.strip_suffix(".jpg").map(|i| (i, "image")).or_else(|| name.strip_suffix(".vtt").and_then(|r| r.split_once('.')).map(|(i, _)| (i, "vtt"))) else { return false };
        if !self.inner.lock().unwrap().items.iter().any(|i| i.id == id) { return false; }
        net::small(&format!("/video/{name}"), kind).ok().is_some_and(|b| write_safe(&self.site.join(name), &b).is_ok())
    }
    pub fn state(&self) -> Value {
        let g = self.inner.lock().unwrap();
        self.state_of(&g)
    }
    fn state_of(&self, g: &Inner) -> Value {
        let items: Vec<Value> = g.items.iter().map(|i| {
            let h = g.kept.have.get(&i.file);
            json!({ "id": i.id, "file": i.file, "long": i.long, "size": h.map_or(i.guess, |h| h.size), "have": h.is_some(), "queued": g.queue.contains(&i.file), "failed": g.failed.get(&i.file) })
        }).collect();
        json!({ "items": items, "state": g.state, "now": g.now.as_ref().map(|n| json!({ "file": n.0, "got": n.1, "size": n.2 })), "speed": g.speed as u64, "free": self.free(), "auto": g.kept.auto, "mobile": g.kept.mobile, "looked": g.kept.looked, "seq": g.seq })
    }
    fn tell(&self, g: &mut Inner) {
        g.seq += 1;
        let js = format!("window.HE&&HE.onVideos({})", self.state_of(g));
        if let Some(w) = self.app.get_webview_window("main") { let _ = w.eval(js); }
    }
    fn set(&self, state: &'static str) { let mut g = self.inner.lock().unwrap(); if g.state != state { g.state = state; if state != "working" { g.speed = 0.0; } self.tell(&mut g); } }

    /// puts videos in the queue. `ids` empty = every video that is missing
    pub fn start(&self, ids: &[String], mobile: bool, by_hand: bool) {
        let mut g = self.inner.lock().unwrap();
        if ids.is_empty() { g.kept.auto = true; if by_hand { g.kept.skip.clear(); } }
        g.kept.mobile = mobile;
        g.kept.paused = false;
        g.failed.clear();
        let want: Vec<String> = g.items.iter().filter(|i| if ids.is_empty() { !g.kept.skip.contains(&i.file) } else { ids.contains(&i.id) }).map(|i| i.file.clone()).filter(|f| !g.kept.have.contains_key(f)).collect();
        for f in &want { g.kept.skip.remove(f); }
        if ids.is_empty() { for f in want { if !g.queue.contains(&f) && g.now.as_ref().is_none_or(|n| n.0 != f) { g.queue.push_back(f) } } }
        else { for f in want.into_iter().rev() { g.queue.retain(|x| *x != f); if g.now.as_ref().is_none_or(|n| n.0 != f) { g.queue.push_front(f) } } } // asked for by hand: first
        g.stop = false;
        g.again = true;
        if !g.queue.is_empty() || g.now.is_some() { g.state = "working"; } else { g.state = "idle"; }
        self.save(&g);
        self.tell(&mut g);
        self.wake.notify_all();
    }
    pub fn pause(&self) { let mut g = self.inner.lock().unwrap(); g.stop = true; g.kept.paused = true; g.state = if g.queue.is_empty() && g.now.is_none() { "idle" } else { "paused" }; g.speed = 0.0; self.save(&g); self.tell(&mut g); self.wake.notify_all(); }
    /// "Download later": nothing is fetched by itself any more
    pub fn later(&self) { let mut g = self.inner.lock().unwrap(); g.stop = true; g.cut = g.now.is_some(); g.kept.auto = false; g.kept.paused = false; g.queue.clear(); g.state = "idle"; g.speed = 0.0; self.save(&g); self.tell(&mut g); self.wake.notify_all(); }
    pub fn delete(&self, ids: &[String]) {
        let mut g = self.inner.lock().unwrap();
        let files: Vec<String> = g.items.iter().filter(|i| ids.contains(&i.id)).map(|i| i.file.clone()).collect();
        for f in files {
            if g.now.as_ref().is_some_and(|n| n.0 == f) { g.cut = true; } // only this file is broken off
            for p in [f.clone(), format!("{f}.part"), format!("{f}.tag")] { let _ = fs::remove_file(self.dir.join(p)); }
            g.kept.have.remove(&f);
            g.queue.retain(|x| *x != f);
            g.kept.skip.insert(f);
        }
        if g.queue.is_empty() && g.now.is_none() { g.state = "idle"; }
        self.save(&g);
        self.tell(&mut g);
    }
    /// reads every downloaded video again; a damaged one is thrown away and fetched once more
    pub fn check(&self) -> Value {
        let all: Vec<(String, Have)> = self.inner.lock().unwrap().kept.have.iter().map(|(k, v)| (k.clone(), v.clone())).collect();
        let mut bad = vec![];
        for (f, h) in &all {
            if tag_of(&self.dir.join(f)).ok().as_deref() != Some(h.tag.as_str()) {
                bad.push(f.trim_end_matches(".mp4").to_string());
                let _ = fs::remove_file(self.dir.join(f));
                self.inner.lock().unwrap().kept.have.remove(f);
            }
        }
        if !bad.is_empty() { let m = self.inner.lock().unwrap().kept.mobile; self.start(&bad, m, true); }
        json!({ "checked": all.len(), "bad": bad })
    }
    /// looks once a week whether a video on the website is newer than ours; the old one stays until the new one is complete
    fn compare(&self) {
        let have: Vec<(String, Have)> = { let g = self.inner.lock().unwrap(); if secs().saturating_sub(g.kept.compared) < WEEK { return; } g.kept.have.iter().map(|(k, v)| (k.clone(), v.clone())).collect() };
        let mut newer = vec![];
        for (f, h) in have {
            let Ok(r) = net::file(&format!("/video/{f}"), "bytes=0-0", "video/") else { return };
            let tag = etag(r.headers());
            if r.status().as_u16() == 206 && tag.len() == 32 && tag != h.tag { newer.push(f); }
        }
        let mut g = self.inner.lock().unwrap();
        g.kept.compared = secs();
        for f in newer { if !g.queue.contains(&f) { g.queue.push_back(f) } }
        self.save(&g);
        self.wake.notify_all();
    }

    fn work(self: Arc<Self>) {
        std::thread::sleep(Duration::from_secs(2));
        let first = self.inner.lock().unwrap().kept.auto;
        if first && self.refresh().is_ok() { let mut g = self.inner.lock().unwrap(); self.tell(&mut g); }
        if first && !self.inner.lock().unwrap().kept.paused { let m = self.inner.lock().unwrap().kept.mobile; self.start(&[], m, false); self.compare(); }
        let (mut tries, mut wait) = (BTreeMap::<String, (u32, String)>::new(), 2u64);
        loop {
            let file = {
                let mut g = self.inner.lock().unwrap();
                while g.stop || g.queue.is_empty() { if !g.stop && g.state == "working" { g.state = "idle"; g.speed = 0.0; self.tell(&mut g); } g = self.wake.wait(g).unwrap(); }
                g.again = false;
                g.queue.pop_front().unwrap()
            };
            if !self.inner.lock().unwrap().kept.mobile && net::metered(&self.app) == Some(true) {
                { let mut g = self.inner.lock().unwrap(); g.queue.push_front(file); }
                self.set("mobile");
                self.nap(10);
                continue;
            }
            self.set("working");
            self.inner.lock().unwrap().now = Some((file.clone(), 0, 0));
            let r = self.fetch(&file);
            let mut g = self.inner.lock().unwrap();
            g.now = None;
            if r.is_ok() { g.cut = false; }
            match r {
                Ok(h) => { wait = 2; tries.remove(&file); g.kept.sizes.insert(file.clone(), h.size); if let Some(i) = g.items.iter_mut().find(|i| i.file == file) { i.guess = h.size; } g.kept.have.insert(file, h); self.save(&g); self.tell(&mut g); }
                Err(Trouble::Paused) => {
                    if std::mem::take(&mut g.cut) { if g.kept.skip.contains(&file) { for e in ["part", "tag"] { let _ = fs::remove_file(self.dir.join(format!("{file}.{e}"))); } } } else { g.queue.push_front(file); }
                    self.tell(&mut g);
                }
                Err(Trouble::Full) => { g.queue.push_front(file); g.state = "full"; g.stop = true; g.speed = 0.0; self.tell(&mut g); }
                Err(Trouble::Gone) => { g.failed.insert(file, "gone".into()); self.tell(&mut g); }
                Err(Trouble::Damaged(tag)) => {
                    let t = tries.entry(file.clone()).or_default();
                    t.0 += 1; t.1 = tag;
                    if t.0 < 4 { g.queue.push_front(file) } else { tries.remove(&file); g.failed.insert(file, "damaged".into()); }
                    self.tell(&mut g);
                }
                Err(Trouble::Offline(e)) => {
                    log::info!("waiting for the internet: {e}");
                    g.queue.push_front(file);
                    drop(g);
                    self.set("waiting");
                    self.nap(wait);
                    wait = (wait * 2).min(30);
                }
            }
        }
    }
    /// waits, but goes on at once when somebody presses a button
    fn nap(&self, s: u64) { let g = self.inner.lock().unwrap(); if g.again || g.stop { return; } let _ = self.wake.wait_timeout_while(g, Duration::from_secs(s), |g| !g.again && !g.stop); }

    fn fetch(&self, file: &str) -> Result<Have, Trouble> {
        let (part, note, done) = (self.dir.join(format!("{file}.part")), self.dir.join(format!("{file}.tag")), self.dir.join(file));
        let mut at = fs::metadata(&part).map_or(0, |m| m.len());
        let old = fs::read_to_string(&note).unwrap_or_default();
        if at > 0 && old.is_empty() { at = 0; }
        let ask = |at: u64| net::file(&format!("/video/{file}"), &if at > 0 { format!("bytes={at}-") } else { String::new() }, "video/").map_err(Trouble::Offline);
        let mut r = ask(at)?;
        let mut tag = etag(r.headers());
        let bad_part = at > 0 && (r.status().as_u16() == 416 || (r.status().as_u16() == 206 && tag != old));
        if bad_part { at = 0; r = ask(0)?; tag = etag(r.headers()); } // the website has another version now, or the piece is too long: from the start
        let code = r.status().as_u16();
        if code == 404 || code == 410 { return Err(Trouble::Gone); }
        if code == 200 { at = 0; } else if code != 206 { return Err(Trouble::Offline(format!("answer {code}"))); }
        let head = |n: &str| r.headers().get(n).and_then(|v| v.to_str().ok()).map(String::from);
        if !head("content-type").unwrap_or_default().starts_with("video/") { return Err(Trouble::Offline("not a video: perhaps a log-in page of this network".into())); }
        let size = if code == 206 { head("content-range").and_then(|v| v.rsplit('/').next().and_then(|n| n.parse().ok())) } else { head("content-length").and_then(|v| v.parse().ok()) };
        let known = size.or_else(|| self.inner.lock().unwrap().items.iter().find(|i| i.file == file).map(|i| i.guess)).unwrap_or(0);
        if self.free() < known.saturating_sub(at) + RESERVE { return Err(Trouble::Full); }
        let disk = |e: std::io::Error| if full_disk(&e) { Trouble::Full } else { Trouble::Offline(e.to_string()) };
        write_safe(&note, tag.as_bytes()).map_err(disk)?;
        let mut out = OpenOptions::new().create(true).write(true).truncate(at == 0).append(at > 0).open(&part).map_err(disk)?;
        let mut body = r.body_mut().with_config().limit(4_000_000_000).reader();
        let (mut buf, mut told, mut mark) = (vec![0u8; 64 * 1024], Instant::now() - Duration::from_secs(9), (Instant::now(), at));
        loop {
            { let g = self.inner.lock().unwrap(); if g.stop || g.cut { let _ = out.flush(); return Err(Trouble::Paused); } }
            let n = match body.read(&mut buf) { Ok(n) => n, Err(e) => { let _ = out.flush(); return Err(Trouble::Offline(e.to_string())) } };
            if n == 0 { break; }
            out.write_all(&buf[..n]).map_err(disk)?;
            at += n as u64;
            #[cfg(feature = "selftest")]
            crate::selftest::slow(n);
            if told.elapsed() > Duration::from_millis(500) {
                let mut g = self.inner.lock().unwrap();
                let s = mark.0.elapsed().as_secs_f64();
                if s > 1.0 { let v = (at - mark.1) as f64 / s; g.speed = if g.speed > 0.0 { g.speed * 0.6 + v * 0.4 } else { v }; mark = (Instant::now(), at); }
                g.now = Some((file.into(), at, known.max(at)));
                if !g.stop { g.state = "working"; }
                self.tell(&mut g);
                told = Instant::now();
            }
        }
        out.sync_all().map_err(disk)?;
        drop(out);
        if size.is_some_and(|s| at < s) { return Err(Trouble::Offline("the connection ended early".into())); }
        // is it really the file of the website?
        let real = tag_of(&part).map_err(disk)?;
        let right = if tag.len() == 32 { real == tag } else { mp4_whole(&part) };
        if !right || size.is_some_and(|s| at != s) {
            let _ = fs::remove_file(&part);
            let _ = fs::remove_file(&note);
            return Err(Trouble::Damaged(real));
        }
        fs::rename(&part, &done).map_err(disk)?;
        let _ = fs::remove_file(&note);
        Ok(Have { size: at, tag: real })
    }
}
fn etag(h: &tauri::http::HeaderMap) -> String { h.get("etag").and_then(|v| v.to_str().ok()).unwrap_or("").trim_start_matches("W/").trim_matches('"').to_string() }

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn tag_is_the_same_as_the_website_gives() {
        // echo -n "hello" > x.txt; blake3(base64("hello") + "txt")
        let p = std::env::temp_dir().join(format!("he-{}.txt.part", std::process::id()));
        fs::write(&p, b"hello").unwrap();
        let want = blake3::hash(b"aGVsbG8=txt").to_hex()[..32].to_string();
        assert_eq!(tag_of(&p).unwrap(), want);
        let big: Vec<u8> = (0..2_000_001u32).map(|i| (i % 251) as u8).collect(); // more than one block
        fs::write(&p, &big).unwrap();
        assert_eq!(tag_of(&p).unwrap(), blake3::hash((STANDARD.encode(&big) + "txt").as_bytes()).to_hex()[..32].to_string());
        fs::remove_file(&p).unwrap();
    }
    #[test]
    fn half_an_mp4_is_seen() {
        let p = std::env::temp_dir().join(format!("he-{}.mp4", std::process::id()));
        let b = |t: &[u8; 4], n: usize| { let mut v = ((n + 8) as u32).to_be_bytes().to_vec(); v.extend(t); v.extend(vec![1; n]); v };
        let whole = [b(b"ftyp", 8), b(b"moov", 40), b(b"mdat", 500)].concat();
        fs::write(&p, &whole).unwrap();
        assert!(mp4_whole(&p));
        fs::write(&p, &whole[..300]).unwrap();
        assert!(!mp4_whole(&p));
        fs::remove_file(&p).unwrap();
    }
}
