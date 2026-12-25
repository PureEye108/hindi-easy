//! The only way out to the internet: https://hindi.pureeye.art, for the account and the videos.
use crate::secure;
use serde_json::{json, Value};
use std::{sync::OnceLock, time::Duration};
use tauri::AppHandle;

pub fn site() -> String {
    #[cfg(feature = "selftest")]
    if let Some(s) = crate::selftest::site() { return s; }
    "https://hindi.pureeye.art".into()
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
    let mut r = agent().get(format!("{}{path}", site())).config().timeout_global(Some(Duration::from_secs(60))).build().call().map_err(|e| e.to_string())?;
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
