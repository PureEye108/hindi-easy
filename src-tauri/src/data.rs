//! Progress and settings on disk. The page keeps its data in the web view's storage; this is the safe copy that survives everything else.
use serde_json::Value;
use std::{fs, io::Write, path::{Path, PathBuf}};

/// writes to a new file first, so a power cut can never leave half a file
pub fn write_safe(path: &Path, data: &[u8]) -> std::io::Result<()> {
    let tmp = path.with_extension("new");
    let mut f = fs::File::create(&tmp)?;
    f.write_all(data)?;
    f.sync_all()?;
    drop(f);
    fs::rename(tmp, path)
}
pub struct Data { file: PathBuf, back: PathBuf }
impl Data {
    pub fn new(dir: &Path) -> Self { Self { file: dir.join("progress.json"), back: dir.join("progress.backup.json") } }
    fn read(p: &Path) -> Option<Value> { serde_json::from_slice::<Value>(&fs::read(p).ok()?).ok().filter(|v| v.is_object()) }
    pub fn load(&self) -> Value { Self::read(&self.file).or_else(|| Self::read(&self.back)).unwrap_or(Value::Null) }
    pub fn save(&self, v: &Value) -> Result<(), String> {
        if !v.is_object() { return Err("not an object".into()); }
        // the backup is renewed at most once an hour, and only from a file that can be read
        let old = fs::metadata(&self.back).and_then(|m| m.modified()).ok().and_then(|t| t.elapsed().ok()).map_or(true, |d| d.as_secs() > 3600);
        if old { if let Some(v) = Self::read(&self.file) { let _ = write_safe(&self.back, v.to_string().as_bytes()); } }
        write_safe(&self.file, v.to_string().as_bytes()).map_err(|e| e.to_string())
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[test]
    fn broken_file_falls_back() {
        let d = std::env::temp_dir().join(format!("he-data-{}", std::process::id()));
        fs::create_dir_all(&d).unwrap();
        let s = Data::new(&d);
        assert!(s.load().is_null());
        s.save(&json!({"a": 1})).unwrap();
        s.save(&json!({"a": 2})).unwrap();
        assert_eq!(s.load()["a"], 2);
        fs::write(d.join("progress.json"), b"{\"a\": 2").unwrap(); // cut off in the middle
        assert_eq!(s.load()["a"], 1);
        assert!(s.save(&json!(null)).is_err());
        fs::remove_dir_all(&d).unwrap();
    }
}
