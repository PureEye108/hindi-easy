//! The log-in is kept in the key store of each system: Windows Credential Manager, Apple Keychain, Android Keystore.
use tauri::AppHandle;

#[cfg(any(windows, target_os = "macos", target_os = "ios"))]
mod os {
    use super::*;
    fn entry() -> Result<keyring::Entry, String> { keyring::Entry::new("art.pureeye.hindieasy", "session").map_err(|e| e.to_string()) }
    pub fn get(_: &AppHandle) -> Option<String> { entry().ok()?.get_password().ok() }
    pub fn set(_: &AppHandle, t: &str) -> Result<(), String> { entry()?.set_password(t).map_err(|e| e.to_string()) }
    pub fn delete(_: &AppHandle) { if let Ok(e) = entry() { let _ = e.delete_credential(); } }
}
#[cfg(target_os = "android")]
mod os {
    use super::*;
    use serde::{Deserialize, Serialize};
    use tauri::{plugin::{Builder, PluginHandle, TauriPlugin}, Manager, Wry};
    pub struct Native(PluginHandle<Wry>);
    #[derive(Serialize)]
    struct Arg<'a> { value: &'a str }
    #[derive(Deserialize, Default)]
    #[serde(default)]
    struct Out { value: Option<String>, metered: Option<bool>, ok: Option<bool> }
    pub fn plugin() -> TauriPlugin<Wry> {
        Builder::new("native").setup(|app, api| { app.manage(Native(api.register_android_plugin("art.pureeye.hindieasy", "NativePlugin")?)); Ok(()) }).build()
    }
    fn call(app: &AppHandle, name: &str, value: &str) -> Result<Out, String> { app.state::<Native>().0.run_mobile_plugin::<Out>(name, Arg { value }).map_err(|e| e.to_string()) }
    pub fn get(app: &AppHandle) -> Option<String> { call(app, "keyGet", "").ok()?.value.filter(|v| !v.is_empty()) }
    pub fn set(app: &AppHandle, t: &str) -> Result<(), String> { call(app, "keySet", t).map(|_| ()) }
    pub fn delete(app: &AppHandle) { let _ = call(app, "keyDelete", ""); }
    pub fn android_metered(app: &AppHandle) -> Option<bool> { call(app, "metered", "").ok()?.metered }
    pub fn notes_allowed(app: &AppHandle, ask: bool) -> bool { call(app, "notesAllowed", if ask { "ask" } else { "" }).inspect_err(|e| log::error!("reminders: {e}")).is_ok_and(|o| o.ok == Some(true)) }
    pub fn notes_plan(app: &AppHandle, json: &str) -> Result<(), String> { call(app, "notesPlan", json).map(|_| ()) }
}
/// Linux is only used to test the app while it is being written
#[cfg(target_os = "linux")]
mod os {
    use super::*;
    use tauri::Manager;
    fn file(app: &AppHandle) -> std::path::PathBuf { app.state::<crate::App>().dir.join("session.test") }
    pub fn get(app: &AppHandle) -> Option<String> { std::fs::read_to_string(file(app)).ok() }
    pub fn set(app: &AppHandle, t: &str) -> Result<(), String> { std::fs::write(file(app), t).map_err(|e| e.to_string()) }
    pub fn delete(app: &AppHandle) { let _ = std::fs::remove_file(file(app)); }
}
pub use os::*;
