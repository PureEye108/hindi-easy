//! Hindi Easy: the lessons of hindi.pureeye.art as an app that works without the internet.
#[cfg(any(target_os = "macos", target_os = "ios"))]
mod apple;
mod content;
mod data;
mod net;
mod remind;
mod secure;
#[cfg(feature = "selftest")]
mod selftest;
mod serve;
mod update;
mod videos;

use serde_json::{json, Value};
use std::{path::PathBuf, sync::{Arc, OnceLock}};
use tauri::{AppHandle, Manager, State, Url, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;

pub struct App { pub dir: PathBuf, data: data::Data, videos: OnceLock<Arc<videos::Videos>>, content: OnceLock<Arc<content::Content>> }
type R<T> = Result<T, String>;

/// slow work must not hold up the window
async fn aside<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> R<T> { tauri::async_runtime::spawn_blocking(f).await.map_err(|e| e.to_string()) }
fn vids(app: &AppHandle) -> Arc<videos::Videos> { app.state::<App>().videos.get().unwrap().clone() }

fn lessons(app: &AppHandle) -> Arc<content::Content> { app.state::<App>().content.get().unwrap().clone() }

#[tauri::command]
fn save(state: State<'_, App>, data: Value) -> R<()> { state.data.save(&data) }
#[tauri::command]
async fn api(app: AppHandle, path: String, body: Option<Value>) -> R<Value> { aside(move || net::api(&app, &path, body)).await? }
#[tauri::command]
async fn forget_login(app: AppHandle) -> R<()> { aside(move || secure::delete(&app)).await }
#[tauri::command]
async fn metered(app: AppHandle) -> R<Option<bool>> { aside(move || net::metered(&app)).await }
#[tauri::command]
async fn videos_state(app: AppHandle) -> R<Value> { aside(move || vids(&app).state()).await }
#[tauri::command]
async fn videos_refresh(app: AppHandle) -> R<Value> { aside(move || { let v = vids(&app); let r = v.refresh(); let mut s = v.state(); s["offline"] = json!(r.is_err()); s }).await }
#[tauri::command]
async fn videos_start(app: AppHandle, ids: Vec<String>, mobile: bool) -> R<()> { aside(move || vids(&app).start(&ids, mobile, true)).await }
#[tauri::command]
async fn videos_pause(app: AppHandle) -> R<()> { aside(move || vids(&app).pause()).await }
#[tauri::command]
async fn videos_later(app: AppHandle) -> R<()> { aside(move || vids(&app).later()).await }
#[tauri::command]
async fn videos_delete(app: AppHandle, ids: Vec<String>) -> R<()> { aside(move || vids(&app).delete(&ids)).await }
#[tauri::command]
async fn videos_check(app: AppHandle) -> R<Value> { aside(move || vids(&app).check()).await }
#[tauri::command]
fn lessons_state(app: AppHandle) -> Value { lessons(&app).state() }
#[tauri::command]
async fn lessons_look(app: AppHandle, mobile: bool) -> R<Value> { aside(move || { let r = lessons(&app).look(mobile); vids(&app).news(); r }).await }
#[tauri::command]
async fn lessons_apply(app: AppHandle) -> R<bool> { aside(move || lessons(&app).apply()).await }
#[tauri::command]
fn lessons_ok(app: AppHandle) { lessons(&app).ok() }
#[tauri::command]
fn lessons_bad(app: AppHandle) { lessons(&app).take_back() }
#[tauri::command]
fn lessons_auto(app: AppHandle, on: bool) { lessons(&app).auto(on) }
/// "install the new version now": the app closes and comes back as the new one
#[tauri::command]
fn update_now(app: AppHandle) -> bool { let y = lessons(&app).install(true); if y { app.exit(0); } y }
#[tauri::command]
async fn remind(app: AppHandle, notes: Vec<remind::Note>, ask: bool) -> R<bool> {
    aside(move || {
        if notes.is_empty() { return remind::plan(&app, &[]).map(|_| true); }
        if !remind::allowed(&app, ask) { return Ok(false); }
        let soon = remind::now_ms() + 3000;
        remind::plan(&app, &notes.into_iter().filter(|n| n.at > soon).take(30).collect::<Vec<_>>()).map(|_| true)
    }).await?
}
#[tauri::command]
fn open_link(app: AppHandle, url: String) -> R<()> {
    let u = Url::parse(&url).map_err(|e| e.to_string())?;
    if u.scheme() != "https" && u.scheme() != "http" { return Err("only web links".into()); }
    app.opener().open_url(u.as_str(), None::<&str>).map_err(|e| e.to_string())
}
/// a folder "Hindi Easy data" beside the program makes it portable: everything stays in that folder
#[cfg(desktop)]
pub(crate) fn portable() -> Option<PathBuf> { let d = std::env::current_exe().ok()?.parent()?.join("Hindi Easy data"); d.is_dir().then_some(d) }

fn ours(u: &Url) -> bool { u.scheme() == "hindi" || (matches!(u.scheme(), "http" | "https") && u.host_str() == Some("hindi.localhost")) || u.scheme() == "about" }

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut b = tauri::Builder::default();
    #[cfg(desktop)]
    {
        // a second start only brings the open window to the front
        b = b.plugin(tauri_plugin_single_instance::init(|app, _, _| { if let Some(w) = app.get_webview_window("main") { let _ = w.unminimize(); let _ = w.show(); let _ = w.set_focus(); } }));
        if !cfg!(feature = "selftest") { b = b.plugin(tauri_plugin_window_state::Builder::default().build()); }
    }
    b = b.plugin(tauri_plugin_opener::init());
    #[cfg(target_os = "android")]
    { b = b.plugin(secure::plugin()); }
    b = b.invoke_handler(tauri::generate_handler![
        save, api, forget_login, metered, videos_state, videos_refresh, videos_start, videos_pause, videos_later, videos_delete, videos_check, lessons_state, lessons_look, lessons_apply, lessons_ok, lessons_bad, lessons_auto, update_now, remind, open_link,
        #[cfg(feature = "selftest")] selftest::report,
        #[cfg(feature = "selftest")] selftest::control
    ]);
    b.register_asynchronous_uri_scheme_protocol("hindi", |ctx, req, answer| {
        let app = ctx.app_handle().clone();
        std::thread::spawn(move || {
            #[cfg(feature = "selftest")]
            if let Some(r) = selftest::page(&req) { return answer.respond(r); }
            let (site, videos) = app.state::<App>().videos.get().map(|v| v.dirs()).unwrap_or_default();
            if let Some(n) = req.uri().path().strip_prefix("/video/").filter(|n| (n.ends_with(".jpg") || n.ends_with(".vtt")) && !content::has(&format!("/video/{n}")) && !site.join(n).exists()) { if let Some(v) = app.state::<App>().videos.get() { v.small_file(n); } }
            answer.respond(serve::serve(&req, &site, &videos));
        });
    })
    .setup(|app| {
        let h = app.handle().clone();
        #[allow(unused_mut)]
        let mut dir = app.path().app_local_data_dir()?;
        #[cfg(desktop)]
        let own = portable();
        #[cfg(desktop)]
        if let Some(d) = &own { dir = d.clone(); }
        #[cfg(feature = "selftest")]
        if let Some(d) = selftest::dir() { dir = d; }
        std::fs::create_dir_all(&dir)?;
        let data = data::Data::new(&dir);
        let boot = json!({ "saved": data.load(), "platform": std::env::consts::OS, "version": env!("CARGO_PKG_VERSION"), "test": cfg!(feature = "selftest") });
        #[cfg(feature = "selftest")]
        let boot = selftest::boot(boot);
        app.manage(App { dir: dir.clone(), data, videos: OnceLock::new(), content: OnceLock::new() });
        let _ = app.state::<App>().content.set(content::Content::open(h.clone(), &dir)); // first: the lists of the videos are in it
        let v = videos::Videos::new(h.clone(), &dir);
        let first = v.state();
        let _ = app.state::<App>().videos.set(v);
        let script = format!("window.HE_BOOT={boot};window.HE_VIDEOS={first};");
        let hh = h.clone();
        #[allow(unused_mut)]
        let mut w = WebviewWindowBuilder::new(app, "main", WebviewUrl::CustomProtocol("hindi://localhost/index.html".parse()?))
            .initialization_script(script)
            .on_navigation(move |u| { if ours(u) { return true; } let _ = hh.opener().open_url(u.as_str(), None::<&str>); false })
            .on_new_window(move |u, _| { if matches!(u.scheme(), "http" | "https") && !ours(&u) { let _ = h.opener().open_url(u.as_str(), None::<&str>); } tauri::webview::NewWindowResponse::Deny });
        w = w.background_color(tauri::window::Color(247, 241, 229, 255)); // also below short pages on the iPad
        #[cfg(desktop)]
        {
            w = w.title("Hindi Easy").inner_size(1080.0, 820.0).min_inner_size(360.0, 480.0).zoom_hotkeys_enabled(true);
            #[cfg(feature = "selftest")]
            if let Some((x, y)) = selftest::size() { w = w.inner_size(x, y); }
            if own.is_some() || cfg!(feature = "selftest") { w = w.data_directory(dir.join("web")); }
        }
        w.build()?;
        Ok(())
    })
    .build(tauri::generate_context!())
    .expect("Hindi Easy could not start")
    .run(|app, e| if let tauri::RunEvent::Exit = e { if let Some(c) = app.state::<App>().content.get() { c.install(false); } }); // a new version that is ready is put in place now
}
