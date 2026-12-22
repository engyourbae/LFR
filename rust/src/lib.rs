//! Inti Rust Luti'O Farmstead. V2: konfigurasi + rumus murni + normalisasi save.
//! Data config dihasilkan dari js/config.js (rust/data/config.json), jadi sama persis dengan versi asli.
//! Angka acak TIDAK dibuat di Rust: JS mengirim nilai 0..1 agar hasil bisa dibandingkan persis.
use serde::Deserialize;
use serde_json::{Map, Value};
use std::sync::OnceLock;

pub const ABI_VERSION: u32 = 2;
const CONFIG_JSON: &str = include_str!("../data/config.json");

#[derive(Deserialize)]
struct Mutation { id: String, tier: f64, w: f64, mult: f64 }
#[derive(Deserialize)]
struct Size { kg: f64 }
#[derive(Deserialize)]
struct Crop { id: String, kg: f64, #[serde(default)] secret: bool }
#[derive(Deserialize)]
struct Config {
    #[serde(rename = "CROPS")] crops: Vec<Crop>,
    #[serde(rename = "MUTATIONS")] mutations: Vec<Mutation>,
    #[serde(rename = "SIZES")] sizes: Vec<Size>,
    #[serde(rename = "OLD_MUT")] old_mut: Map<String, Value>,
}
fn cfg() -> &'static Config {
    static C: OnceLock<Config> = OnceLock::new();
    C.get_or_init(|| serde_json::from_str(CONFIG_JSON).expect("config.json rusak"))
}
fn clamp(v: f64, a: f64, b: f64) -> f64 { v.max(a).min(b) }

// ---------- rumus (padanan config.js) ----------
pub fn mut_chance(kaca: bool, badai: bool, l: f64) -> f64 {
    let mm = (if kaca { 1.6 } else { 1.0 }) * (if badai { 1.8 } else { 1.0 });
    clamp(0.10 * mm * (1.0 + l * 0.22), 0.0, 0.7)
}
pub fn tier_weights(l: f64) -> Vec<f64> {
    cfg().mutations.iter().map(|m| m.w * (1.0 + l * 0.32 * (m.tier - 1.0))).collect()
}
/// r1 menentukan jadi mutasi atau tidak, r2 memilih tier. Hasil: indeks MUTATIONS atau -1.
pub fn roll_mutation(r1: f64, r2: f64, kaca: bool, badai: bool, l: f64) -> i32 {
    if r1 >= mut_chance(kaca, badai, l) { return -1; }
    let ws = tier_weights(l);
    let tot: f64 = ws.iter().sum();
    let mut r = r2 * tot;
    for (i, w) in ws.iter().enumerate() { r -= w; if r <= 0.0 { return i as i32; } }
    0
}
pub fn roll_size(r: f64, l: f64) -> u32 {
    let big = 0.04 * (1.0 + l * 0.18);
    if r < big { 2 } else if r < big + 0.16 * (1.0 + l * 0.15) { 1 } else { 0 }
}
fn mu(i: i32) -> Option<&'static Mutation> { if i < 0 { None } else { cfg().mutations.get(i as usize) } }
pub fn item_rank(mut_idx: i32, sz: u32, kg: f64) -> f64 {
    mu(mut_idx).map_or(0.0, |m| m.tier * 10.0) + sz as f64 * 3.0 + kg * 0.01
}
pub fn item_luck(mut_idx: i32, sz: u32) -> f64 {
    let m = mu(mut_idx);
    0.05 + sz as f64 * 0.12 + m.map_or(0.0, |m| m.tier * 0.13) + if m.is_some() && sz > 0 { 0.1 } else { 0.0 }
}
pub fn item_buff(mut_idx: i32, sz: u32) -> f64 {
    0.02 + mu(mut_idx).map_or(0.0, |m| m.mult * 0.01) + sz as f64 * 0.03
}
/// kg mentah sebelum pembulatan toFixed(2) di JS. r dalam 0..1 (padanan rand(0.82, 1.22)).
pub fn item_kg(crop_idx: usize, mut_idx: i32, sz: u32, r: f64) -> f64 {
    let c = &cfg().crops[crop_idx];
    c.kg * cfg().sizes[sz as usize].kg * mu(mut_idx).map_or(1.0, |m| 1.0 + m.tier * 0.04) * (0.82 + r * 0.40)
}

// ---------- normalisasi save (padanan load()) ----------
/// Mengembalikan tambalan (patch) field state dari data save, memakai aturan yang sama dengan load() di JS.
/// Bag format lama (objek) ditandai "legacyBag":true dan tetap ditangani JS (butuh angka acak).
pub fn normalize_save(raw: &str) -> Option<String> {
    let d: Value = serde_json::from_str(raw).ok()?;
    let c = cfg();
    let mut o = Map::new();
    for k in ["coins", "diamonds", "essence", "level", "exp", "dayT"] {
        if let Some(v) = d.get(k) { if v.is_number() { o.insert(k.into(), v.clone()); } }
    }
    if let Some(s) = d.get("selectedCrop").and_then(Value::as_str) {
        if c.crops.iter().any(|x| x.id == s) { o.insert("selectedCrop".into(), s.into()); }
    }
    if let Some(v) = d.get("unlockedLocs") { if v.is_array() { o.insert("unlockedLocs".into(), v.clone()); } }
    if let Some(Value::Object(p)) = d.get("plotsByLoc") {
        let mut out = Map::new();
        for (k, arr) in p {
            let mut arr = arr.clone();
            if let Value::Array(list) = &mut arr {
                for plot in list.iter_mut() {
                    if let Value::Object(po) = plot {
                        if let Some(m) = po.get("mutation").cloned() {
                            let bad = match &m { Value::String(s) => !s.is_empty() && !c.mutations.iter().any(|x| &x.id == s), Value::Null | Value::Bool(false) => false, _ => true };
                            if bad { let r = m.as_str().and_then(|s| c.old_mut.get(s).cloned()).unwrap_or(Value::Null); po.insert("mutation".into(), r); }
                        }
                        if !po.get("sizeTier").map_or(false, Value::is_number) { po.insert("sizeTier".into(), 0.into()); }
                    }
                }
            }
            out.insert(k.clone(), arr);
        }
        o.insert("plotsByLoc".into(), Value::Object(out));
    }
    match d.get("bag") {
        Some(Value::Array(b)) => {
            let bag: Vec<Value> = b.iter().filter(|it| it.get("crop").and_then(Value::as_str).map_or(false, |cr| c.crops.iter().any(|x| x.id == cr))).cloned().collect();
            let max = bag.iter().map(|it| it.get("id").and_then(Value::as_f64).unwrap_or(0.0)).fold(0.0, f64::max);
            let ni = d.get("nextItem").and_then(Value::as_f64).filter(|n| *n != 0.0);
            o.insert("nextItem".into(), match ni { Some(_) => d["nextItem"].clone(), None => (max as i64 + 1).into() });
            o.insert("bag".into(), Value::Array(bag));
        }
        Some(Value::Object(_)) => { o.insert("legacyBag".into(), true.into()); }
        _ => {}
    }
    if let Some(Value::Array(dp)) = d.get("display") {
        if dp.len() == 4 && d.get("v").and_then(Value::as_f64) == Some(2.0) { o.insert("display".into(), d["display"].clone()); }
    }
    if let Some(Value::Array(s)) = d.get("secrets") {
        let f: Vec<Value> = s.iter().filter(|id| id.as_str().map_or(false, |i| c.crops.iter().any(|x| x.id == i && x.secret))).cloned().collect();
        o.insert("secrets".into(), Value::Array(f));
    }
    if let Some(v) = d.get("seen") { if v.is_object() || v.is_array() { o.insert("seen".into(), v.clone()); } }
    serde_json::to_string(&Value::Object(o)).ok()
}

// ---------- ekspor C-ABI untuk browser ----------
static mut OUT: Vec<u8> = Vec::new();
fn set_out(s: String) -> *const u8 {
    unsafe { let o = &mut *std::ptr::addr_of_mut!(OUT); *o = s.into_bytes(); o.as_ptr() }
}
#[no_mangle] pub extern "C" fn core_abi_version() -> u32 { ABI_VERSION }
#[no_mangle] pub extern "C" fn core_out_len() -> usize { unsafe { (*std::ptr::addr_of!(OUT)).len() } }
#[no_mangle] pub extern "C" fn core_alloc(n: usize) -> *mut u8 { let mut v = Vec::<u8>::with_capacity(n); let p = v.as_mut_ptr(); std::mem::forget(v); p }
#[no_mangle] pub unsafe extern "C" fn core_free(p: *mut u8, n: usize) { drop(Vec::from_raw_parts(p, 0, n)); }
#[no_mangle] pub extern "C" fn core_config_json() -> *const u8 { set_out(CONFIG_JSON.to_string()) }
#[no_mangle] pub unsafe extern "C" fn core_normalize_save(p: *const u8, n: usize) -> *const u8 {
    let s = std::str::from_utf8(std::slice::from_raw_parts(p, n)).unwrap_or("");
    set_out(normalize_save(s).unwrap_or_default())
}
#[no_mangle] pub extern "C" fn core_mut_chance(kaca: u32, badai: u32, l: f64) -> f64 { mut_chance(kaca != 0, badai != 0, l) }
#[no_mangle] pub extern "C" fn core_roll_mutation(r1: f64, r2: f64, kaca: u32, badai: u32, l: f64) -> i32 { roll_mutation(r1, r2, kaca != 0, badai != 0, l) }
#[no_mangle] pub extern "C" fn core_roll_size(r: f64, l: f64) -> u32 { roll_size(r, l) }
#[no_mangle] pub extern "C" fn core_item_rank(m: i32, sz: u32, kg: f64) -> f64 { item_rank(m, sz, kg) }
#[no_mangle] pub extern "C" fn core_item_luck(m: i32, sz: u32) -> f64 { item_luck(m, sz) }
#[no_mangle] pub extern "C" fn core_item_buff(m: i32, sz: u32) -> f64 { item_buff(m, sz) }
#[no_mangle] pub extern "C" fn core_item_kg(crop: u32, m: i32, sz: u32, r: f64) -> f64 { item_kg(crop as usize, m, sz, r) }

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn abi_cocok_bridge() {
        assert!(include_str!("../../js/rust_bridge.js").contains(&format!("const ABI = {};", ABI_VERSION)));
    }
    #[test] fn rumus_dasar() {
        assert_eq!(mut_chance(false, false, 0.0), 0.10);
        assert_eq!(mut_chance(true, true, 100.0), 0.7);
        assert_eq!(roll_size(0.0, 0.0), 2);
        assert_eq!(roll_size(0.99, 0.0), 0);
        assert_eq!(roll_mutation(0.99, 0.0, false, false, 0.0), -1);
        assert_eq!(roll_mutation(0.0, 0.0, false, false, 0.0), 0);
    }
    #[test] fn save_lama_dinormalkan() {
        let r = normalize_save(r#"{"v":1,"coins":9,"selectedCrop":"x","bag":[{"id":3,"crop":"sawi"},{"id":4,"crop":"hantu"}],"secrets":["sawi","nanas"],"plotsByLoc":{"utama":[{"mutation":"zamrud"}]}}"#).unwrap();
        let v: Value = serde_json::from_str(&r).unwrap();
        assert_eq!(v["coins"], 9); assert!(v.get("selectedCrop").is_none());
        assert_eq!(v["bag"].as_array().unwrap().len(), 1); assert_eq!(v["nextItem"], 4);
        assert_eq!(v["secrets"], serde_json::json!(["nanas"]));
        assert_eq!(v["plotsByLoc"]["utama"][0]["mutation"], "besi"); assert_eq!(v["plotsByLoc"]["utama"][0]["sizeTier"], 0);
    }
}
