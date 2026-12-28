//! Makes a lesson pack with everything that is new since the lessons inside the published apps and since the packs before.
//! lessons pack  <project> <out> <n> <day> <previous list or -> <built-*.json ...>     ends with 3 when nothing changed
//! lessons built <project> <out.json>                                                 the content of the app that is built from this project now
#[path = "../../../src-tauri/pack.rs"]
mod pack;
use serde_json::{json, Map, Value};
use std::{collections::{BTreeMap, HashMap, HashSet}, env, fs, path::Path, process::exit};

fn read(p: &str) -> Value { serde_json::from_slice(&fs::read(p).unwrap_or_else(|e| panic!("{p}: {e}"))).unwrap() }
fn write_pack(out: &str, name: &str, files: &BTreeMap<&str, &Vec<u8>>) -> Value {
    let (mut list, mut at) = (Map::new(), 0);
    for (h, d) in files { list.insert(h.to_string(), json!([at, d.len()])); at += d.len(); }
    let head = serde_json::to_vec(&list).unwrap();
    let mut b = [b"HEPACK1\n".as_slice(), &(head.len() as u32).to_le_bytes(), &head].concat();
    for d in files.values() { b.extend_from_slice(d); }
    fs::write(format!("{out}/{name}"), &b).unwrap();
    println!("{name}: {} files, {:.2} MB", files.len(), b.len() as f64 / 1e6);
    json!({ "name": name, "size": b.len(), "b3": blake3::hash(&b).to_hex().to_string() })
}
fn main() {
    let a: Vec<String> = env::args().skip(1).collect();
    let project = Path::new(&a[1]);
    let files: Vec<(String, String, Vec<u8>)> = pack::assemble(&project.join("web"), &project.join("layer")).into_iter().map(|(n, d)| (n, pack::hash(&d), d)).collect();
    if a[0] == "built" { let l: HashSet<&String> = files.iter().map(|f| &f.1).collect(); fs::write(&a[2], serde_json::to_vec(&l).unwrap()).unwrap(); println!("{} files", files.len()); return; }
    let (out, n, day) = (&a[2], a[3].parse::<u32>().unwrap(), &a[4]);
    let old = if a[5] == "-" { json!({ "packs": [], "files": {} }) } else { read(&a[5]) };
    let old_files = old["files"].as_object().unwrap();
    let changed = files.iter().filter(|(p, h, _)| old_files.get(p).is_none_or(|v| v[0] != h.as_str())).count();
    let gone = old_files.keys().filter(|p| files.binary_search_by(|f| f.0.as_str().cmp(p)).is_err()).count();
    println!("{} files, {changed} new or changed, {gone} removed", files.len());
    if changed == 0 && gone == 0 { exit(3); }
    // a file counts as "in the app" only when every published app has it
    let apps: Vec<HashSet<String>> = a[6..].iter().map(|p| read(p).as_array().unwrap().iter().map(|h| h.as_str().unwrap().to_string()).collect()).collect();
    assert!(!apps.is_empty(), "no built-*.json");
    let in_app = |h: &str| apps.iter().all(|s| s.contains(h));
    let old_packs = old["packs"].as_array().unwrap();
    let in_pack: HashMap<&str, usize> = old_files.values().filter(|v| v[1] != 0).map(|v| (v[0].as_str().unwrap(), v[1].as_u64().unwrap() as usize)).collect();
    let used: HashSet<usize> = files.iter().filter(|f| !in_app(&f.1)).filter_map(|f| in_pack.get(f.1.as_str()).copied()).collect();
    let (mut packs, mut number, mut place): (Vec<Value>, HashMap<usize, usize>, HashMap<&str, usize>) = Default::default();
    if used.len() > 12 { // many small packs become one; who has them already does not need it
        let all: BTreeMap<&str, &Vec<u8>> = files.iter().filter(|f| !in_app(&f.1) && in_pack.contains_key(f.1.as_str())).map(|f| (f.1.as_str(), &f.2)).collect();
        packs.push(write_pack(out, &format!("lessons-{n}-all.pack"), &all));
        for h in all.keys() { place.insert(h, 1); }
    } else {
        let mut u: Vec<usize> = used.into_iter().collect();
        u.sort();
        for k in u { packs.push(old_packs[k - 1].clone()); number.insert(k, packs.len()); }
        for (h, k) in &in_pack { if let Some(x) = number.get(k) { place.insert(h, *x); } }
    }
    let new: BTreeMap<&str, &Vec<u8>> = files.iter().filter(|f| !in_app(&f.1) && !place.contains_key(f.1.as_str())).map(|f| (f.1.as_str(), &f.2)).collect();
    if !new.is_empty() { packs.push(write_pack(out, &format!("lessons-{n}.pack"), &new)); for h in new.keys() { place.insert(h, packs.len()); } }
    let list: Map<String, Value> = files.iter().map(|(p, h, _)| (p.clone(), json!([h, if in_app(h) { 0 } else { place[h.as_str()] }]))).collect();
    let text = serde_json::to_vec(&json!({ "n": n, "day": day, "packs": packs, "files": list })).unwrap();
    fs::write(format!("{out}/lessons-{n}.json"), &text).unwrap();
    let src = fs::read_to_string(project.join("src-tauri/src/content.rs")).unwrap();
    let api: u32 = src.split("pub const API: u32 = ").nth(1).unwrap().split(';').next().unwrap().parse().unwrap();
    fs::write(format!("{out}/latest.json"), serde_json::to_vec_pretty(&json!({ "n": n, "day": day, "api": api, "index": format!("lessons-{n}.json"), "b3": blake3::hash(&text).to_hex().to_string(), "app": Value::Null })).unwrap()).unwrap();
}
