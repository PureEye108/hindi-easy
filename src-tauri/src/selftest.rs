//! Only in test builds (feature "selftest"): another website address, slow or full "disks", and a script that uses the app like a person.
use serde_json::Value;
use std::{path::PathBuf, sync::atomic::{AtomicU64, Ordering::Relaxed}, sync::OnceLock, time::Duration};
use tauri::{http::{Request, Response}, AppHandle, Manager};

fn var(n: &str) -> Option<String> {
    #[cfg(target_os = "android")]
    { static F: OnceLock<Value> = OnceLock::new(); return F.get_or_init(|| std::fs::read("/data/data/art.pureeye.hindieasy/hindieasy.json").ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or(Value::Null))[n].as_str().map(String::from); }
    #[allow(unreachable_code)]
    { static _K: OnceLock<()> = OnceLock::new(); std::env::var(n).ok().filter(|v| !v.is_empty()) }
}
pub fn site() -> Option<String> { var("HE_SITE") }
pub fn lessons() -> Option<String> { var("HE_LESSONS") }
pub fn dir() -> Option<PathBuf> { var("HE_DIR").map(PathBuf::from) }
pub fn boot(mut b: Value) -> Value { b["plan"] = var("HE_PLAN").into(); b["site"] = var("HE_SITE").is_some().into(); b["stay"] = var("HE_STAY").is_some().into(); b["quiet"] = var("HE_QUIET").is_some().into(); b["lessons"] = var("HE_LESSONS").is_some().into(); b }
#[cfg(desktop)]
pub fn size() -> Option<(f64, f64)> { let s = var("HE_SIZE")?; let (a, b) = s.split_once('x')?; Some((a.parse().ok()?, b.parse().ok()?)) }
static SLOW: AtomicU64 = AtomicU64::new(0); // bytes per second, 0 = full speed
static FREE: AtomicU64 = AtomicU64::new(u64::MAX);
pub fn slow(n: usize) { let s = SLOW.load(Relaxed); if s > 0 { std::thread::sleep(Duration::from_secs_f64(n as f64 / s as f64)); } }
pub fn free() -> Option<u64> { let n = FREE.load(Relaxed); (n != u64::MAX).then_some(n) }
pub fn page(req: &Request<Vec<u8>>) -> Option<Response<Vec<u8>>> {
    let script = match req.uri().path() { "/_test/run.js" => option_env!("HE_TEST_SCRIPT").map(|s| s.as_bytes().to_vec()).or_else(|| var("HE_SCRIPT").and_then(|p| std::fs::read(p).ok())).unwrap_or_else(|| include_bytes!("../../tools/test/run.js").to_vec()), _ => return None };
    Some(Response::builder().header("content-type", "text/javascript; charset=utf-8").body(script).unwrap())
}
#[tauri::command]
pub fn report(app: AppHandle, line: String) {
    println!("HE-TEST {line}");
    #[cfg(target_os = "android")]
    log::info!("HE-TEST {line}");
    use std::io::Write;
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(app.state::<crate::App>().dir.join("test.log")) { let _ = writeln!(f, "{line}"); }
}
#[tauri::command]
pub async fn control(app: AppHandle, what: String, value: Value) -> Result<Value, String> {
    let dir = app.state::<crate::App>().dir.clone();
    match what.as_str() {
        "slow" => SLOW.store(value.as_u64().unwrap_or(0), Relaxed),
        "free" => FREE.store(value.as_u64().unwrap_or(u64::MAX), Relaxed),
        "damage" => { // changes one byte in the middle of a downloaded video
            use std::io::{Seek, SeekFrom, Write};
            let mut f = std::fs::OpenOptions::new().write(true).open(dir.join("videos").join(value.as_str().unwrap_or(""))).map_err(|e| e.to_string())?;
            let n = f.metadata().map_err(|e| e.to_string())?.len();
            f.seek(SeekFrom::Start(n / 2)).and_then(|_| f.write_all(b"\x00DAMAGED\x00")).map_err(|e| e.to_string())?;
        }
        "files" => return Ok(std::fs::read_dir(dir.join("videos")).map(|d| d.flatten().map(|e| serde_json::json!([e.file_name().to_string_lossy(), e.metadata().map_or(0, |m| m.len())])).collect()).unwrap_or_default()),
        #[cfg(any(target_os = "macos", target_os = "ios"))]
        "notes" => { let (planned, shown) = crate::apple::notify_counts(); return Ok(serde_json::json!({ "planned": planned, "shown": shown })); }
        "get" => { let t = crate::net::agent().get(format!("{}{}", crate::net::site(), value.as_str().unwrap_or(""))).call().map_err(|e| e.to_string())?.body_mut().read_to_string().map_err(|e| e.to_string())?; return serde_json::from_str(&t).map_err(|e| e.to_string()); }
        "lessons" => return Ok(std::fs::read_dir(dir.join("lessons")).map(|d| d.flatten().map(|e| serde_json::json!([e.file_name().to_string_lossy(), e.metadata().map_or(0, |m| m.len())])).collect()).unwrap_or_default()),
        "ack" => return Ok(std::fs::read_to_string(dir.join("ack")).unwrap_or_default().into()),
        "exit" => app.exit(value.as_i64().unwrap_or(0) as i32),
        _ => return Err("?".into()),
    }
    Ok(Value::Null)
}
