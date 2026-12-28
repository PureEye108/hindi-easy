//! The only ways out to the internet: https://hindi.pureeye.art for the account, the speaking check and the videos, and GitHub for new lessons and new versions.
use crate::secure;
use serde_json::{json, Value};
use std::{sync::OnceLock, time::Duration};
use tauri::AppHandle;

pub fn site() -> String {
    #[cfg(feature = "selftest")]
    if let Some(s) = crate::selftest::site() { return s; }
    "https://hindi.pureeye.art".into()
}
/// the same website at its host's own address. Files from here do not use up the free daily limit that the website and its log-in share.
const FILES: &str = "https://hindi-learning.pureeyephotography.workers.dev";
/// where the job on GitHub puts new lessons. None in tests that did not ask for it.
pub fn lessons() -> Option<String> {
    #[cfg(feature = "selftest")]
    return crate::selftest::lessons();
    #[allow(unreachable_code)]
    Some("https://github.com/PureEye108/hindi-easy/releases/download/lessons".into())
}
type Answer = tauri::http::Response<ureq::Body>;
/// asks for a file, from byte `at` on
pub fn open(url: &str, at: u64) -> Result<Answer, String> { let mut q = agent().get(url); if at > 0 { q = q.header("range", format!("bytes={at}-")); } q.call().map_err(|e| e.to_string()) }
pub fn get(url: &str, limit: u64) -> Result<Vec<u8>, String> {
    let mut r = agent().get(url).config().timeout_global(Some(Duration::from_secs(120))).build().call().map_err(|e| e.to_string())?;
    if r.status().as_u16() != 200 { return Err(format!("answer {}: {url}", r.status())); }
    r.body_mut().with_config().limit(limit).read_to_vec().map_err(|e| e.to_string())
}
/// a file of the website; if the first address does not have it, the public one is asked
pub fn file(path: &str, range: &str, kind: &str) -> Result<Answer, String> {
    let ask = |base: &str| { let mut q = agent().get(format!("{base}{path}")); if !range.is_empty() { q = q.header("range", range); } q.call().map_err(|e| e.to_string()) };
    let good = |r: &Answer| matches!(r.status().as_u16(), 200 | 206 | 416) && (r.status().as_u16() == 416 || r.headers().get("content-type").and_then(|v| v.to_str().ok()).is_some_and(|t| t.contains(kind)));
    let site = site();
    if site == "https://hindi.pureeye.art" { if let Ok(r) = ask(FILES) { if good(&r) { return Ok(r); } } }
    ask(&site)
}
pub fn agent() -> &'static ureq::Agent {
    static A: OnceLock<ureq::Agent> = OnceLock::new();
    A.get_or_init(|| {
        ureq::Agent::config_builder().http_status_as_error(false).timeout_connect(Some(Duration::from_secs(15))).timeout_recv_response(Some(Duration::from_secs(40))).timeout_per_read(Some(Duration::from_secs(25)))
            .user_agent(concat!("HindiEasy/", env!("CARGO_PKG_VERSION"))).build().into()
    })
}
/// one call to the website's /api. The session is kept in the system's key store and never shown to the page.
pub fn api(app: &AppHandle, path: &str, body: Option<Value>) -> Result<Value, String> {
    if !path.starts_with('/') || path.contains("..") { return Err("path".into()); }
    let url = format!("{}/api{path}", site());
    let cookie = secure::get(app).map(|t| format!("hp_session={t}")).unwrap_or_default();
    let limit = Some(Duration::from_secs(60));
    let r = match body {
        Some(b) => { let mut q = agent().post(&url).header("content-type", "application/json"); if !cookie.is_empty() { q = q.header("cookie", &cookie); } q.config().timeout_global(limit).build().send(b.to_string().as_bytes()) }
        None => { let mut q = agent().get(&url); if !cookie.is_empty() { q = q.header("cookie", &cookie); } q.config().timeout_global(limit).build().call() }
    };
    let mut r = r.map_err(|e| format!("offline: {e}"))?;
    let status = r.status().as_u16();
    let set = r.headers().get_all("set-cookie").iter().filter_map(|v| v.to_str().ok()).find_map(|v| v.strip_prefix("hp_session=").map(|v| v.split(';').next().unwrap_or("").to_string()));
    let text = r.body_mut().with_config().limit(20_000_000).read_to_string().map_err(|e| format!("offline: {e}"))?;
    // a hotel's log-in page or an error page is not an answer of the site
    let j: Value = serde_json::from_str(&text).map_err(|_| format!("offline: unexpected answer {status}"))?;
    if let Some(t) = set {
        if t.len() == 64 && t.bytes().all(|c| c.is_ascii_hexdigit()) { secure::set(app, &t)? } else { secure::delete(app) }
    }
    Ok(json!({ "status": status, "json": j }))
}
/// a small file of the website, only if it is what it should be (the site answers missing files with its front page)
pub fn small(path: &str, kind: &str) -> Result<Vec<u8>, String> {
    let mut r = file(path, "", kind)?;
    let ok = r.status().as_u16() == 200 && r.headers().get("content-type").and_then(|v| v.to_str().ok()).is_some_and(|t| t.contains(kind));
    if !ok { return Err(format!("not there: {path}")); }
    r.body_mut().with_config().limit(20_000_000).read_to_vec().map_err(|e| e.to_string())
}

/// Some(true) = the connection costs money (mobile data), Some(false) = it does not, None = the system does not say
pub fn metered(app: &AppHandle) -> Option<bool> {
    let _ = app;
    #[cfg(windows)]
    {
        use windows::Networking::Connectivity::{NetworkCostType, NetworkInformation};
        let c = NetworkInformation::GetInternetConnectionProfile().ok()?.GetConnectionCost().ok()?;
        let t = c.NetworkCostType().ok()?;
        return Some(t == NetworkCostType::Fixed || t == NetworkCostType::Variable);
    }
    #[cfg(target_os = "android")]
    return crate::secure::android_metered(app);
    #[cfg(any(target_os = "macos", target_os = "ios"))]
    return crate::apple::expensive();
    #[allow(unreachable_code)]
    None
}
