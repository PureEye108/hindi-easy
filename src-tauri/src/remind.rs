//! Daily reminders that need no internet. The page sends the next days' times and texts; the system shows them, also when the app is closed.
use serde::{Deserialize, Serialize};
use tauri::AppHandle;

#[derive(Deserialize, Serialize, Clone, Debug)]
pub struct Note { pub at: i64, pub title: String, pub body: String }

pub fn now_ms() -> i64 { std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_millis() as i64) }

#[cfg(target_os = "android")]
mod os {
    use super::*;
    pub fn allowed(app: &AppHandle, ask: bool) -> bool { crate::secure::notes_allowed(app, ask) }
    pub fn plan(app: &AppHandle, notes: &[Note]) -> Result<(), String> { crate::secure::notes_plan(app, &serde_json::to_string(notes).map_err(|e| e.to_string())?) }
}
#[cfg(windows)]
mod os {
    use super::*;
    use windows::{core::HSTRING, Data::Xml::Dom::XmlDocument, Foundation::DateTime, UI::Notifications::{NotificationSetting, ScheduledToastNotification, ToastNotificationManager}};
    const ID: &str = "art.pureeye.hindieasy";
    fn esc(s: &str) -> String { s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;") }
    /// tells Windows the name of the app for its notifications, and which program to open when one is clicked (only for this user)
    pub fn register(app: &AppHandle) {
        use tauri::Manager;
        use winreg::{enums::HKEY_CURRENT_USER, RegKey};
        let u = RegKey::predef(HKEY_CURRENT_USER);
        let icon = app.state::<crate::App>().dir.join("icon.png");
        let _ = std::fs::write(&icon, include_bytes!("../icons/128x128.png"));
        if let Ok((k, _)) = u.create_subkey(format!("Software\\Classes\\AppUserModelId\\{ID}")) { let _ = k.set_value("DisplayName", &"Hindi Easy"); let _ = k.set_value("IconUri", &icon.to_string_lossy().to_string()); }
        if let Ok(exe) = std::env::current_exe() {
            if let Ok((k, _)) = u.create_subkey("Software\\Classes\\hindieasy") { let _ = k.set_value("", &"URL:Hindi Easy"); let _ = k.set_value("URL Protocol", &""); }
            if let Ok((k, _)) = u.create_subkey("Software\\Classes\\hindieasy\\shell\\open\\command") { let _ = k.set_value("", &format!("\"{}\" \"%1\"", exe.display())); }
        }
    }
    pub fn allowed(_: &AppHandle, _ask: bool) -> bool {
        ToastNotificationManager::CreateToastNotifierWithId(&HSTRING::from(ID)).and_then(|n| n.Setting()).map_or(true, |s| s == NotificationSetting::Enabled)
    }
    pub fn plan(app: &AppHandle, notes: &[Note]) -> Result<(), String> {
        register(app);
        let run = || -> windows::core::Result<()> {
            let n = ToastNotificationManager::CreateToastNotifierWithId(&HSTRING::from(ID))?;
            for s in n.GetScheduledToastNotifications()? { n.RemoveFromSchedule(&s)?; }
            for x in notes {
                let xml = XmlDocument::new()?;
                xml.LoadXml(&HSTRING::from(format!("<toast activationType=\"protocol\" launch=\"hindieasy://open\"><visual><binding template=\"ToastGeneric\"><text>{}</text><text>{}</text></binding></visual></toast>", esc(&x.title), esc(&x.body))))?;
                // Windows counts in steps of 100 nanoseconds since the year 1601
                let t = ScheduledToastNotification::CreateScheduledToastNotification(&xml, DateTime { UniversalTime: (x.at + 11_644_473_600_000) * 10_000 })?;
                n.AddToSchedule(&t)?;
            }
            Ok(())
        };
        run().map_err(|e| e.to_string())
    }
}
#[cfg(any(target_os = "macos", target_os = "ios"))]
mod os {
    use super::*;
    pub fn allowed(_: &AppHandle, ask: bool) -> bool { crate::apple::notify_allowed(ask) }
    pub fn plan(_: &AppHandle, notes: &[Note]) -> Result<(), String> { crate::apple::notify_plan(notes) }
}
#[cfg(target_os = "linux")]
mod os {
    use super::*;
    pub fn allowed(_: &AppHandle, _: bool) -> bool { true }
    pub fn plan(_: &AppHandle, notes: &[Note]) -> Result<(), String> { log::info!("{} reminders", notes.len()); Ok(()) }
}
pub use os::*;
