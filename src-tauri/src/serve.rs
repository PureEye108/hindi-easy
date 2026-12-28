//! The app's pages, lessons, voices and downloaded videos under one address (hindi://localhost), so the website code runs unchanged.
use crate::content;
use std::{fs, io::{Read, Seek, SeekFrom}, path::Path};
use tauri::http::{header::*, Request, Response, StatusCode};

fn mime(path: &str) -> &'static str {
    match path.rsplit('.').next().unwrap_or("") {
        "html" => "text/html; charset=utf-8", "js" => "text/javascript; charset=utf-8", "css" => "text/css; charset=utf-8", "json" => "application/json; charset=utf-8",
        "mp3" => "audio/mpeg", "mp4" => "video/mp4", "jpg" => "image/jpeg", "png" => "image/png", "svg" => "image/svg+xml", "vtt" => "text/vtt; charset=utf-8", "woff2" => "font/woff2", _ => "application/octet-stream",
    }
}
/// `bytes=a-b`, `bytes=a-`, `bytes=-n`  ->  first and last byte
pub fn range(h: &str, size: u64) -> Option<(u64, u64)> {
    let (a, b) = h.trim().strip_prefix("bytes=")?.split_once('-')?;
    if size == 0 { return None; }
    let (a, b) = match (a.parse::<u64>().ok(), b.parse::<u64>().ok()) { (Some(a), Some(b)) => (a, b.min(size - 1)), (Some(a), None) => (a, size - 1), (None, Some(n)) if n > 0 => (size.saturating_sub(n), size - 1), _ => return None };
    (a <= b && a < size).then_some((a, b))
}
const CSP: &str = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob: https://hindi.pureeye.art https://hindi-learning.pureeyephotography.workers.dev; connect-src 'self' ipc: http://ipc.localhost; object-src 'none'; base-uri 'none'; frame-src 'none'";

fn answer(status: StatusCode, path: &str, body: Vec<u8>, extra: &[(HeaderName, String)]) -> Response<Vec<u8>> {
    let mut r = Response::builder().status(status).header(CONTENT_TYPE, mime(path)).header(CONTENT_LENGTH, body.len()).header(ACCEPT_RANGES, "bytes").header(CACHE_CONTROL, "no-store").header(X_CONTENT_TYPE_OPTIONS, "nosniff");
    if path.ends_with(".html") { r = r.header(CONTENT_SECURITY_POLICY, CSP); }
    for (k, v) in extra { r = r.header(k, v); }
    r.body(body).unwrap()
}
fn part(req: &Request<Vec<u8>>, path: &str, size: u64, get: impl Fn(u64, u64) -> std::io::Result<Vec<u8>>) -> Response<Vec<u8>> {
    let asked = req.headers().get(RANGE).and_then(|v| v.to_str().ok());
    match asked.map(|h| range(h, size)) {
        Some(None) => answer(StatusCode::RANGE_NOT_SATISFIABLE, path, vec![], &[(CONTENT_RANGE, format!("bytes */{size}"))]),
        Some(Some((a, b))) => match get(a, b - a + 1) { Ok(d) => answer(StatusCode::PARTIAL_CONTENT, path, d, &[(CONTENT_RANGE, format!("bytes {a}-{b}/{size}"))]), Err(_) => answer(StatusCode::NOT_FOUND, path, vec![], &[]) },
        None => match get(0, size) { Ok(d) => answer(StatusCode::OK, path, d, &[]), Err(_) => answer(StatusCode::NOT_FOUND, path, vec![], &[]) },
    }
}
/// `site`: files of the website that came after this version of the app; `videos`: downloaded videos
pub fn serve(req: &Request<Vec<u8>>, site: &Path, videos: &Path) -> Response<Vec<u8>> {
    let mut path = req.uri().path().to_string();
    if path == "/" { path = "/index.html".into(); }
    if let Some(name) = path.strip_prefix("/video/") {
        if name.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'.' || c == b'-' || c == b'_') && !name.starts_with('.') {
            for dir in [videos, site] {
                let p = dir.join(name);
                if let Ok(m) = fs::metadata(&p) {
                    if m.is_file() { return part(req, &path, m.len(), |at, n| { let mut f = fs::File::open(&p)?; f.seek(SeekFrom::Start(at))?; let mut v = vec![0; n as usize]; f.read_exact(&mut v)?; Ok(v) }); }
                }
            }
        }
    }
    match content::size(&path) {
        #[cfg(feature = "selftest")]
        Some(_) if path == "/app.js" => { let t = String::from_utf8(content::read(&path).unwrap()).unwrap(); let d = t.replace("let L = null; // running lesson", "let L = null; window.HE_L = () => L;"); assert!(d != t); answer(StatusCode::OK, &path, d.into_bytes(), &[]) } // the test must see the running lesson
        Some(n) => part(req, &path, n, |at, n| content::part(&path, at, n)),
        None => answer(StatusCode::NOT_FOUND, &path, b"Not found".to_vec(), &[]),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn ranges() {
        assert_eq!(range("bytes=0-", 10), Some((0, 9)));
        assert_eq!(range("bytes=2-5", 10), Some((2, 5)));
        assert_eq!(range("bytes=2-500", 10), Some((2, 9)));
        assert_eq!(range("bytes=-3", 10), Some((7, 9)));
        assert_eq!(range("bytes=10-", 10), None);
        assert_eq!(range("bytes=5-2", 10), None);
        assert_eq!(range("x", 10), None);
        assert_eq!(range("bytes=0-", 0), None);
    }
    #[test]
    fn no_way_out_of_the_folder() {
        let d = std::env::temp_dir();
        for p in ["/video/../../etc/passwd", "/video/%2e%2e/x", "/video/.hidden", "/video/"] {
            let r = serve(&Request::builder().uri(format!("hindi://localhost{p}")).body(vec![]).unwrap(), &d, &d);
            assert_eq!(r.status(), 404, "{p}");
        }
        assert_eq!(serve(&Request::builder().uri("hindi://localhost/").body(vec![]).unwrap(), &d, &d).status(), 200);
    }
}
