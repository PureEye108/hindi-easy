//! A new version of the app itself. Windows and Mac: the app loads it, checks it and puts it in place when it is closed.
//! Android: the person opens the download page. iPhone: only Apple's App Store or TestFlight can do it.
use serde_json::Value;
use std::path::Path;

pub const VERSION: &str = env!("CARGO_PKG_VERSION");
pub fn newer(a: &str, b: &str) -> bool { let f = |s: &str| s.split('.').map(|x| x.parse::<u32>().unwrap_or(0)).collect::<Vec<_>>(); !a.is_empty() && f(a) > f(b) }

/// what the list says for this device; "self": the app can do it without help
pub fn for_this_device(a: &Value) -> Option<Value> {
    let key = match std::env::consts::OS { "windows" => "windows", "macos" => "mac", "android" => "android", "linux" if cfg!(feature = "selftest") => "windows", _ => return None };
    #[cfg(target_os = "android")]
    if crate::content::place().is_some_and(|p| p.lines().nth(2) == Some("store")) { return None; } // Google Play brings the new version itself
    let mut v = a[key].clone();
    if !v["url"].as_str().is_some_and(|u| u.starts_with("https://github.com/PureEye108/hindi-easy/releases/") || (cfg!(feature = "selftest") && u.starts_with("http://"))) { return None; }
    v["page"] = a["page"].clone();
    v["self"] = able().into();
    Some(v)
}
#[cfg(windows)]
fn able() -> bool { crate::portable().is_none() }
#[cfg(windows)]
pub fn run(f: &Path, again: bool) -> Result<(), String> {
    #[link(name = "user32")]
    extern "system" { fn GetSystemMetrics(i: i32) -> i32; }
    if unsafe { GetSystemMetrics(0x2000) } != 0 { return Err("Windows is shutting down; next time".into()); } // half an installation would be worse than an old app
    let mut c = std::process::Command::new(f);
    c.args(["/P", "/UPDATE"]); // only a small window with a bar, no questions
    if again { c.arg("/R"); }
    c.spawn().map(|_| ()).map_err(|e| e.to_string())
}
#[cfg(target_os = "macos")]
fn bundle() -> Option<std::path::PathBuf> {
    let p = std::env::current_exe().ok()?.ancestors().nth(3)?.to_path_buf();
    let s = p.to_str()?;
    if p.extension()? != "app" || s.contains("/AppTranslocation/") || s.starts_with("/Volumes/") { return None; }
    let t = p.parent()?.join(format!(".hindi-easy-{}", std::process::id())); // may this folder be written?
    std::fs::create_dir(&t).ok()?;
    let _ = std::fs::remove_dir(&t);
    Some(p)
}
#[cfg(target_os = "macos")]
fn able() -> bool { bundle().is_some() }
/// waits for the end of the app, unpacks the new one beside the old one, looks whether it is whole, and changes the two; if anything fails the old one stays
#[cfg(target_os = "macos")]
pub fn run(f: &Path, again: bool) -> Result<(), String> {
    use std::os::unix::process::CommandExt;
    let app = bundle().ok_or("this folder cannot be changed")?;
    const DO: &str = r#"for i in $(seq 1 100); do kill -0 "$1" 2>/dev/null || break; sleep 0.2; done
T="$(dirname "$2")/.hindi-easy-new"; rm -rf "$T"; mkdir "$T" && ditto -x -k "$3" "$T" && N="$(ls -d "$T"/*.app | head -1)" && codesign --verify --deep "$N" && mv "$2" "$T/old" && { mv "$N" "$2" || mv "$T/old" "$2"; }
rm -rf "$T"; [ "$4" = 1 ] && open "$2""#;
    std::process::Command::new("/bin/sh").args(["-c", DO, "sh", &std::process::id().to_string()]).arg(&app).arg(f).arg(if again { "1" } else { "0" }).process_group(0).spawn().map(|_| ()).map_err(|e| e.to_string())
}
#[cfg(not(any(windows, target_os = "macos")))]
fn able() -> bool { cfg!(feature = "selftest") && cfg!(target_os = "linux") }
#[cfg(not(any(windows, target_os = "macos")))]
pub fn run(f: &Path, again: bool) -> Result<(), String> { println!("HE-TEST would install {} {again}", f.display()); Ok(()) }

#[cfg(test)]
mod tests {
    #[test]
    fn versions() { use super::newer; assert!(newer("1.1.0", "1.0.9")); assert!(newer("1.10.0", "1.9.3")); assert!(!newer("1.1.0", "1.1.0")); assert!(!newer("", "1.0.0")); assert!(!newer("1.0.5", "1.1.0")); }
}
