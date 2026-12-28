// Puts the website copy (web/) and the app's own pages (layer/) together, exactly as the app shows them.
// Used by build.rs (what goes inside the program) and by tools/lessons (the lesson packs that the app loads by itself later).
use std::{fs, path::{Path, PathBuf}};

fn walk(dir: &Path, prefix: &str, out: &mut Vec<(String, PathBuf)>) {
    let mut list: Vec<_> = fs::read_dir(dir).unwrap_or_else(|e| panic!("{}: {e}", dir.display())).flatten().collect();
    list.sort_by_key(|e| e.file_name());
    for e in list {
        let name = e.file_name().into_string().unwrap();
        if name.starts_with('.') { continue; }
        let p = e.path();
        if p.is_dir() { walk(&p, &format!("{prefix}{name}/"), out) } else if !name.ends_with(".mp4") { out.push((format!("{prefix}{name}"), p)) }
    }
}
/// a change to the website's text that must succeed, or everything stops and says which place has moved
fn swap(text: &str, from: &str, to: &str, file: &str) -> String {
    assert!(text.contains(from), "\n\n{file} has changed: cannot find `{from}`. Look at src-tauri/pack.rs.\n\n");
    text.replace(from, to)
}
// The website speaks of "this browser"; in the app it is this device. Both languages change together, because the English text is the key of the Vietnamese one.
const WORDS: [(&str, &str, &str, &str); 8] = [
    ("This browser does not keep data. Your progress is lost when you close it.", "This device does not keep data. Your progress is lost when you close the app.", "Trình duyệt này không lưu dữ liệu. Đóng lại là mất tiến độ.", "Máy này không lưu được dữ liệu. Đóng ứng dụng là mất tiến độ."),
    ("This browser cannot speak. Try Chrome or Edge.", "There is no recording of this one, and this device has no Hindi voice.", "Trình duyệt này không đọc được. Hãy thử Chrome hoặc Edge.", "Phần này chưa có bản ghi âm, và máy này không có giọng đọc tiếng Hindi."),
    ("Your progress is saved only in this browser, on this device.", "Your progress is saved only on this device.", "Tiến độ chỉ được lưu trong trình duyệt này, trên máy này.", "Tiến độ chỉ được lưu trên máy này."),
    ("This browser cannot record.", "This device cannot record.", "Trình duyệt này không ghi âm được.", "Máy này không ghi âm được."),
    ("If you clear this browser or change device, your progress is gone. An account is free, keeps it safe and can send reminders.", "If you delete this app or change device, your progress is gone. An account is free and keeps it safe.", "Nếu xóa dữ liệu trình duyệt hoặc đổi máy, tiến độ sẽ mất. Tài khoản miễn phí, giữ tiến độ an toàn và có thể gửi thư nhắc.", "Nếu xóa ứng dụng hoặc đổi máy, tiến độ sẽ mất. Tài khoản miễn phí và giữ tiến độ an toàn."),
    ("your progress stays only in your browser and nothing about it is sent to the site", "your progress stays only on your device and nothing about it is sent to the site", "tiến độ chỉ nằm trong trình duyệt của bạn", "tiến độ chỉ nằm trên máy của bạn"),
    ("The microphone is closed. Allow it for this page in your browser. Inside Zalo or Facebook, open the page in Safari or Chrome first.", "The microphone is closed. Allow it for Hindi Easy in the settings of your device.", "Micro đang tắt. Hãy cho phép trang này dùng micro trong trình duyệt. Nếu đang mở trong Zalo hoặc Facebook, hãy mở trang bằng Safari hoặc Chrome trước.", "Micro đang tắt. Hãy cho phép Hindi Easy dùng micro trong phần cài đặt của máy."),
    ("The check does not answer now. You can still compare the two voices.", "The check does not answer now. It needs the internet. You can still compare the two voices.", "Phần kiểm tra hiện không trả lời. Bạn vẫn có thể tự so sánh hai giọng.", "Phần kiểm tra hiện không trả lời. Phần này cần có mạng. Bạn vẫn có thể tự so sánh hai giọng."),
];
// buttons and notes of the website that have no Vietnamese yet. They stand before the website's own list, so its own words win as soon as it has them.
const MORE: &str = r#""ui":{"Say it, the computer checks":"Nói và để máy kiểm tra","Create a free account to use this.":"Hãy tạo tài khoản miễn phí để dùng phần này.","#;
fn change(name: &str, data: Vec<u8>) -> Vec<u8> {
    if !(name == "/index.html" || name == "/data/vi.json" || (name.ends_with(".js") && name.matches('/').count() == 1)) { return data; }
    let mut t = String::from_utf8(data).unwrap_or_else(|_| panic!("{name} is not text"));
    t = if matches!(name, "/index.html" | "/app.js" | "/data/vi.json") { swap(&t, "Hindi Path", "Hindi Easy", name) } else { t.replace("Hindi Path", "Hindi Easy") };
    for (i, (en, en2, vi, vi2)) in WORDS.iter().enumerate() {
        if name == "/app.js" || (name == "/data/vi.json" && i != 5) { t = swap(&t, en, en2, name); } else if name.ends_with(".js") { t = t.replace(en, en2); }
        if name == "/data/vi.json" { t = swap(&t, vi, vi2, name); }
    }
    if name == "/data/vi.json" { t = t.replacen(r#""ui":{"#, MORE, 1); }
    if name == "/index.html" {
        t = swap(&t, "width=device-width, initial-scale=1", "width=device-width, initial-scale=1, viewport-fit=cover", name);
        t = swap(&t, r#"<link rel="stylesheet" href="/app.css">"#, r#"<link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/_app/app.css">"#, name);
        t = swap(&t, r#"<script src="/translit.js"></script>"#, "<script src=\"/_app/texts.js\"></script>\n<script src=\"/_app/native.js\"></script>\n<script src=\"/translit.js\"></script>", name);
        t = swap(&t, r#"<script src="/app.js"></script>"#, "<script src=\"/_app/pages.js\"></script>\n<script src=\"/app.js\"></script>", name);
        t = t.replace("<link rel=\"manifest\" href=\"/app.webmanifest\">\n", ""); // the website's own "put me on the home screen"
    }
    t.into_bytes()
}
/// every file of the app's pages, in the order of their names
pub fn assemble(web: &Path, layer: &Path) -> Vec<(String, Vec<u8>)> {
    let mut files = Vec::new();
    walk(web, "/", &mut files);
    walk(layer, "/_app/", &mut files);
    files.sort();
    files.into_iter().map(|(name, path)| { let d = fs::read(path).unwrap(); let d = change(&name, d); (name, d) }).collect()
}
/// the name of a file's content: the same bytes always have the same one
pub fn hash(d: &[u8]) -> String { blake3::hash(d).to_hex()[..20].to_string() }
