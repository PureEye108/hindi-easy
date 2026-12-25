//! Packs the website copy (../web) and the app's own pages (../layer) into one file that goes inside the program.
use std::{env, fs, io::Write, path::Path};

fn walk(dir: &Path, prefix: &str, out: &mut Vec<(String, std::path::PathBuf)>) {
    let mut list: Vec<_> = fs::read_dir(dir).unwrap_or_else(|e| panic!("{}: {e}", dir.display())).flatten().collect();
    list.sort_by_key(|e| e.file_name());
    for e in list {
        let name = e.file_name().into_string().unwrap();
        if name.starts_with('.') { continue; }
        let p = e.path();
        if p.is_dir() { walk(&p, &format!("{prefix}{name}/"), out) } else if !name.ends_with(".mp4") { out.push((format!("{prefix}{name}"), p)) }
    }
}
/// a change to the website's text that must succeed, or the build stops and says which place has moved
fn swap(text: &str, from: &str, to: &str, file: &str) -> String {
    assert!(text.contains(from), "\n\n{file} has changed: cannot find `{from}`. Look at src-tauri/build.rs.\n\n");
    text.replace(from, to)
}

fn main() {
    println!("cargo:rerun-if-changed=../web");
    println!("cargo:rerun-if-changed=../layer");
    let mut files = Vec::new();
    walk(Path::new("../web"), "/", &mut files);
    walk(Path::new("../layer"), "/_app/", &mut files);
    files.sort();
    let out = env::var("OUT_DIR").unwrap();
    let mut pack = std::io::BufWriter::new(fs::File::create(format!("{out}/pack.bin")).unwrap());
    let (mut index, mut at) = (String::from("&["), 0usize);
    for (name, path) in &files {
        let mut data = fs::read(path).unwrap();
        if matches!(name.as_str(), "/index.html" | "/app.js" | "/data/vi.json") {
            let mut t = swap(&String::from_utf8(data).unwrap(), "Hindi Path", "Hindi Easy", name);
            // the website speaks of "this browser"; in the app it is this device. Both languages change together, because the English text is the key.
            const WORDS: [(&str, &str, &str, &str); 6] = [
                ("This browser does not keep data. Your progress is lost when you close it.", "This device does not keep data. Your progress is lost when you close the app.", "Trình duyệt này không lưu dữ liệu. Đóng lại là mất tiến độ.", "Máy này không lưu được dữ liệu. Đóng ứng dụng là mất tiến độ."),
                ("This browser cannot speak. Try Chrome or Edge.", "There is no recording of this one, and this device has no Hindi voice.", "Trình duyệt này không đọc được. Hãy thử Chrome hoặc Edge.", "Phần này chưa có bản ghi âm, và máy này không có giọng đọc tiếng Hindi."),
                ("Your progress is saved only in this browser, on this device.", "Your progress is saved only on this device.", "Tiến độ chỉ được lưu trong trình duyệt này, trên máy này.", "Tiến độ chỉ được lưu trên máy này."),
                ("This browser cannot record.", "This device cannot record.", "Trình duyệt này không ghi âm được.", "Máy này không ghi âm được."),
                ("If you clear this browser or change device, your progress is gone. An account is free, keeps it safe and can send reminders.", "If you delete this app or change device, your progress is gone. An account is free and keeps it safe.", "Nếu xóa dữ liệu trình duyệt hoặc đổi máy, tiến độ sẽ mất. Tài khoản miễn phí, giữ tiến độ an toàn và có thể gửi thư nhắc.", "Nếu xóa ứng dụng hoặc đổi máy, tiến độ sẽ mất. Tài khoản miễn phí và giữ tiến độ an toàn."),
                ("your progress stays only in your browser and nothing about it is sent to the site", "your progress stays only on your device and nothing about it is sent to the site", "tiến độ chỉ nằm trong trình duyệt của bạn", "tiến độ chỉ nằm trên máy của bạn"),
            ];
            if name != "/index.html" {
                for (i, (en, en2, vi, vi2)) in WORDS.iter().enumerate() {
                    if name == "/app.js" || i != 5 { t = swap(&t, en, en2, name); }
                    if name == "/data/vi.json" { t = swap(&t, vi, vi2, name); }
                }
            }
            if name == "/index.html" {
                t = swap(&t, "width=device-width, initial-scale=1", "width=device-width, initial-scale=1, viewport-fit=cover", name);
                t = swap(&t, r#"<link rel="stylesheet" href="/app.css">"#, r#"<link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/_app/app.css">"#, name);
                t = swap(&t, r#"<script src="/translit.js"></script>"#, "<script src=\"/_app/texts.js\"></script>\n<script src=\"/_app/native.js\"></script>\n<script src=\"/translit.js\"></script>", name);
                t = swap(&t, r#"<script src="/app.js"></script>"#, "<script src=\"/_app/pages.js\"></script>\n<script src=\"/app.js\"></script>", name);
            }
            if name == "/app.js" && env::var("CARGO_FEATURE_SELFTEST").is_ok() { t = swap(&t, "let L = null; // running lesson", "let L = null; window.HE_L = () => L;", name); }
            data = t.into_bytes();
        }
        pack.write_all(&data).unwrap();
        index += &format!("({name:?},{at},{}),", data.len());
        at += data.len();
    }
    pack.flush().unwrap();
    fs::write(format!("{out}/index.rs"), index + "]").unwrap();
    println!("cargo:warning=packed {} files, {:.1} MB", files.len(), at as f64 / 1e6);
    tauri_build::build()
}
