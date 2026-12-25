//! Small pieces for Mac, iPhone and iPad: is the connection expensive, no iCloud backup for videos, the daily reminders.
use std::{ffi::c_void, sync::atomic::{AtomicU8, Ordering}, sync::Once};

type Path = *mut c_void;
#[link(name = "Network", kind = "framework")]
extern "C" {
    fn nw_path_monitor_create() -> *mut c_void;
    fn nw_path_monitor_set_update_handler(m: *mut c_void, h: &block2::Block<dyn Fn(Path)>);
    fn nw_path_monitor_set_queue(m: *mut c_void, q: *mut c_void);
    fn nw_path_monitor_start(m: *mut c_void);
    fn nw_path_is_expensive(p: Path) -> bool;
    fn dispatch_get_global_queue(id: isize, flags: usize) -> *mut c_void;
}
static EXPENSIVE: AtomicU8 = AtomicU8::new(2); // 0 no, 1 yes, 2 not known yet

pub fn expensive() -> Option<bool> {
    static START: Once = Once::new();
    START.call_once(|| unsafe {
        let m = nw_path_monitor_create();
        let b = block2::RcBlock::new(|p: Path| EXPENSIVE.store(nw_path_is_expensive(p) as u8, Ordering::Relaxed));
        nw_path_monitor_set_update_handler(m, &b);
        nw_path_monitor_set_queue(m, dispatch_get_global_queue(0, 0));
        nw_path_monitor_start(m);
        std::thread::sleep(std::time::Duration::from_millis(300)); // the first answer comes at once
    });
    match EXPENSIVE.load(Ordering::Relaxed) { 0 => Some(false), 1 => Some(true), _ => None }
}
/// videos can be downloaded again, so Apple asks to keep them out of the backup
#[cfg(target_os = "ios")]
pub fn no_backup(dir: &std::path::Path) {
    use std::os::unix::ffi::OsStrExt;
    extern "C" { fn setxattr(path: *const i8, name: *const i8, value: *const c_void, size: usize, pos: u32, options: i32) -> i32; }
    if let Ok(p) = std::ffi::CString::new(dir.as_os_str().as_bytes()) { let one = 1u8; unsafe { setxattr(p.as_ptr() as _, c"com.apple.MobileBackup".as_ptr() as _, &one as *const u8 as _, 1, 0, 0); } }
}
mod notes {
    use crate::remind::{now_ms, Note};
    use block2::RcBlock;
    use objc2::runtime::Bool;
    use objc2_foundation::{NSBundle, NSError, NSString};
    use objc2_user_notifications::*;
    use std::{ptr::NonNull, sync::mpsc, time::Duration};
    /// a program outside an .app folder has no notifications, and asking would end it
    fn bundled() -> bool { NSBundle::mainBundle().bundleIdentifier().is_some() }
    pub fn notify_allowed(ask: bool) -> bool {
        if !bundled() { return false; }
        let c = UNUserNotificationCenter::currentNotificationCenter();
        let (tx, rx) = mpsc::channel();
        if ask {
            let b = RcBlock::new(move |ok: Bool, _e: *mut NSError| { let _ = tx.send(ok.as_bool()); });
            let mut o = UNAuthorizationOptions::Alert | UNAuthorizationOptions::Sound;
            if cfg!(feature = "selftest") && std::env::var_os("HE_QUIET_NOTES").is_some() { o |= UNAuthorizationOptions::Provisional; } // the test Macs of GitHub do not show the question
            c.requestAuthorizationWithOptions_completionHandler(o, &b);
            return rx.recv_timeout(Duration::from_secs(180)).unwrap_or(false);
        }
        let b = RcBlock::new(move |s: NonNull<UNNotificationSettings>| { let _ = tx.send(matches!(unsafe { s.as_ref() }.authorizationStatus(), UNAuthorizationStatus::Authorized | UNAuthorizationStatus::Provisional)); });
        c.getNotificationSettingsWithCompletionHandler(&b);
        rx.recv_timeout(Duration::from_secs(5)).unwrap_or(false)
    }
    /// how many reminders are planned and how many the system has shown
    #[cfg(feature = "selftest")]
    pub fn notify_counts() -> (usize, usize) {
        use objc2_foundation::NSArray;
        if !bundled() { return (0, 0); }
        let c = UNUserNotificationCenter::currentNotificationCenter();
        let ((a, ra), (d, rd)) = (mpsc::channel(), mpsc::channel());
        c.getPendingNotificationRequestsWithCompletionHandler(&RcBlock::new(move |l: NonNull<NSArray<UNNotificationRequest>>| { let _ = a.send(unsafe { l.as_ref() }.len()); }));
        c.getDeliveredNotificationsWithCompletionHandler(&RcBlock::new(move |l: NonNull<NSArray<UNNotification>>| { let _ = d.send(unsafe { l.as_ref() }.len()); }));
        let w = Duration::from_secs(5);
        (ra.recv_timeout(w).unwrap_or(0), rd.recv_timeout(w).unwrap_or(0))
    }
    pub fn notify_plan(notes: &[Note]) -> Result<(), String> {
        if !bundled() { return Err("not an app folder".into()); }
        let c = UNUserNotificationCenter::currentNotificationCenter();
        c.removeAllPendingNotificationRequests();
        for (i, n) in notes.iter().enumerate() {
            let s = (n.at - now_ms()) as f64 / 1000.0;
            if s < 1.0 { continue; }
            let x = UNMutableNotificationContent::new();
            x.setTitle(&NSString::from_str(&n.title));
            x.setBody(&NSString::from_str(&n.body));
            x.setSound(Some(&UNNotificationSound::defaultSound()));
            let t = UNTimeIntervalNotificationTrigger::triggerWithTimeInterval_repeats(s, false);
            let r = UNNotificationRequest::requestWithIdentifier_content_trigger(&NSString::from_str(&format!("day-{i}")), &x, Some(&t));
            c.addNotificationRequest_withCompletionHandler(&r, None);
        }
        Ok(())
    }
}
pub use notes::*;
