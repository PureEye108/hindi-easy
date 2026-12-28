//! Packs the website copy (../web) and the app's own pages (../layer) into one file, lessons.pack.
//! Windows, iPhone: that file is inside the program. Mac, Android: it lies beside the program once, because there the program itself exists twice (for two kinds of processor).
#[path = "pack.rs"]
mod pack;
use std::{collections::HashMap, env, fs, io::Write, path::Path};

fn main() {
    for p in ["../web", "../layer", "../lessons.json", "pack.rs"] { println!("cargo:rerun-if-changed={p}"); }
    let out = env::var("OUT_DIR").unwrap();
    let mut file = std::io::BufWriter::new(fs::File::create(format!("{out}/lessons.pack")).unwrap());
    let (mut index, mut at, mut seen, mut n) = (String::from("&["), 0usize, HashMap::<String, usize>::new(), 0);
    for (name, data) in pack::assemble(Path::new("../web"), Path::new("../layer")) {
        let h = pack::hash(&data);
        let place = *seen.entry(h.clone()).or_insert_with(|| { file.write_all(&data).unwrap(); let p = at; at += data.len(); p });
        index += &format!("({name:?},{place},{},{h:?}),", data.len());
        n += 1;
    }
    file.flush().unwrap();
    drop(file);
    fs::write(format!("{out}/index.rs"), index + "]").unwrap();
    // the number and the day of these lessons, see lessons.json
    let j = fs::read_to_string("../lessons.json").unwrap();
    let field = |k: &str| j.split(&format!("\"{k}\":")).nth(1).unwrap_or_else(|| panic!("lessons.json: {k}")).trim_start().trim_start_matches('"').split(['"', ',', '}', '\n']).next().unwrap().trim().to_string();
    fs::write(format!("{out}/lessons.rs"), format!("pub const BUILT: u32 = {};\npub const BUILT_DAY: &str = \"{}\";\n", field("n"), field("day"))).unwrap();
    let to = match env::var("CARGO_CFG_TARGET_OS").unwrap().as_str() { "macos" => Some("gen/pack"), "android" => Some("gen/android/app/src/main/assets"), _ => None };
    if let Some(d) = to {
        println!("cargo:rustc-cfg=beside");
        fs::create_dir_all(d).unwrap();
        let (from, to) = (format!("{out}/lessons.pack"), format!("{d}/lessons.pack"));
        if fs::read(&from).ok() != fs::read(&to).ok() { fs::copy(&from, &to).unwrap(); }
        println!("cargo:rerun-if-changed={to}");
    }
    println!("cargo:rustc-check-cfg=cfg(beside)");
    println!("cargo:warning=packed {n} files, {:.1} MB", at as f64 / 1e6);
    tauri_build::build()
}
