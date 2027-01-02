//! Inti Rust Luti'O Farmstead. V2: konfigurasi + rumus murni + normalisasi save.
//! Data config dihasilkan dari js/config.js (rust/data/config.json), jadi sama persis dengan versi asli.
//! Angka acak TIDAK dibuat di Rust: JS mengirim nilai 0..1 agar hasil bisa dibandingkan persis.
use serde::Deserialize;
use serde_json::{Map, Value};
use std::sync::OnceLock;

pub const ABI_VERSION: u32 = 4;
const CONFIG_JSON: &str = include_str!("../data/config.json");

#[derive(Deserialize)]
struct Mutation { id: String, tier: f64, w: f64, mult: f64 }
#[derive(Deserialize)]
struct Size { kg: f64, coin: f64, vis: f64 }
#[derive(Deserialize)]
struct Crop { id: String, kg: f64, coin: f64, dur: f64, #[serde(default)] secret: bool }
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


// ---------- V3: tas & item (padanan ui.js, v3.js, config.js) ----------
fn mut_of(it: &Value) -> Option<&'static Mutation> {
    it.get("mut").and_then(Value::as_str).and_then(|s| cfg().mutations.iter().find(|m| m.id == s))
}
fn num(it: &Value, k: &str) -> f64 { it.get(k).and_then(Value::as_f64).unwrap_or(0.0) }
fn has_mut(it: &Value) -> bool { it.get("mut").and_then(Value::as_str).map_or(false, |s| !s.is_empty()) }
fn truthy(it: &Value, k: &str) -> bool {
    match it.get(k) { Some(Value::Bool(b)) => *b, Some(Value::Number(n)) => n.as_f64() != Some(0.0), Some(Value::String(s)) => !s.is_empty(), Some(Value::Array(_)) | Some(Value::Object(_)) => true, _ => false }
}
fn rank_of(it: &Value) -> f64 { mut_of(it).map_or(0.0, |m| m.tier * 10.0) + num(it, "sz") * 3.0 + num(it, "kg") * 0.01 }
fn crop_of(it: &Value) -> &'static Crop {
    let id = it.get("crop").and_then(Value::as_str).unwrap_or("");
    cfg().crops.iter().find(|c| c.id == id).unwrap_or(&cfg().crops[0])
}
fn id_of(it: &Value) -> f64 { num(it, "id") }
fn displayed(display: &[Value], id: f64) -> bool { display.iter().any(|d| d.as_f64() == Some(id)) }
fn kind_of(it: &Value) -> &'static str {
    let sz = num(it, "sz") != 0.0;
    if has_mut(it) { if sz { "Mutasi Besar" } else { "Mutasi" } } else if sz { "Besar" } else { "Normal" }
}
/// kode filter: 0 semua, 1 normal, 2 besar, 3 mutasi, 4 mutasi besar
fn filter_ok(it: &Value, f: u32) -> bool {
    let (m, s) = (has_mut(it), num(it, "sz") != 0.0);
    match f { 0 => true, 1 => !m && !s, 2 => !m && s, 3 => m && !s, 4 => m && s, _ => false }
}
/// Harga jual satu item (padanan price() di v3.js): 25% nilai dasar, minimal 1.
pub fn sell_price(crop_idx: usize, mut_idx: i32, sz: u32) -> i32 {
    let c = &cfg().crops[crop_idx];
    let v = c.coin * mu(mut_idx).map_or(1.0, |m| m.mult) * cfg().sizes[sz as usize].coin * 0.25;
    (v.round() as i32).max(1)
}
/// op: 0 urut+filter (arg=kode filter) -> larik id | 1 item terbuang saat tas penuh (arg 0 = aturan ui.js, 1 = aturan v3.js) -> id atau -1
///     2 total kg | 3 slot pajangan untuk item baru | 4 nama+jenis tiap item
pub fn inventory_op(op: u32, input: &str, arg: f64) -> Option<String> {
    let d: Value = serde_json::from_str(input).ok()?;
    let bag = d.get("bag")?.as_array()?;
    let disp: &[Value] = d.get("display").and_then(Value::as_array).map_or(&[], |v| v.as_slice());
    let out: Value = match op {
        0 => {
            let mut l: Vec<&Value> = bag.iter().filter(|i| filter_ok(i, arg as u32)).collect();
            l.sort_by(|a, b| rank_of(b).partial_cmp(&rank_of(a)).unwrap_or(std::cmp::Ordering::Equal));
            Value::Array(l.iter().map(|i| i.get("id").cloned().unwrap_or(Value::Null)).collect())
        }
        1 => {
            let mut lo: Option<&Value> = None;
            for x in bag {
                let ok = !displayed(disp, id_of(x)) && (arg == 0.0 || !truthy(x, "fav"));
                if ok && lo.map_or(true, |l| rank_of(x) < rank_of(l)) { lo = Some(x); }
            }
            lo.map_or(Value::from(-1), |l| l.get("id").cloned().unwrap_or(Value::from(-1)))
        }
        2 => Value::from(bag.iter().fold(0.0, |a, b| a + num(b, "kg"))),
        3 => {
            let find = |x: &Value| bag.iter().any(|i| x.as_f64().map_or(false, |v| id_of(i) == v));
            let mut s: i64 = disp.iter().position(|x| x.is_null() || !find(x)).map_or(-1, |p| p as i64);
            if s < 0 {
                let mut lo = 1e9;
                for (k, x) in disp.iter().enumerate() {
                    let r = bag.iter().find(|i| x.as_f64() == Some(id_of(i))).map_or(0.0, rank_of);
                    if r < lo { lo = r; s = k as i64; }
                }
            }
            Value::from(s)
        }
        4 => Value::Array(bag.iter().map(|i| {
            let (c, m, sz) = (crop_of(i), mut_of(i), num(i, "sz"));
            let _ = m;
            serde_json::json!({ "kind": kind_of(i), "crop": c.id, "sz": sz })
        }).collect()),
        _ => return None,
    };
    serde_json::to_string(&out).ok()
}


// ---------- V4: tanaman & pertumbuhan (padanan updateGrowth/plantAt/updatePlots di game.js) ----------
/// Hujan menyiram otomatis. Padanan dua baris `if (rainy ...) p.watered = true` di updateGrowth.
pub fn watered_after(watered: bool, rainy: bool) -> bool { watered || rainy }
/// Tambahan pertumbuhan satu langkah. Sama persis dengan versi JS: dt sudah dibatasi 0.1 oleh loop render (belum diubah).
pub fn growth_step(growth: f64, dt: f64, speed_mult: f64, watered: bool) -> f64 {
    growth + dt * speed_mult * (if watered { 2.0 } else { 1.0 })
}
pub fn growth_pct(growth: f64, dur: f64) -> f64 { clamp(growth / dur, 0.0, 1.0) }
fn smooth(a: f64, b: f64, x: f64) -> f64 { let t = clamp((x - a) / (b - a), 0.0, 1.0); t * t * (3.0 - 2.0 * t) }
fn vis(tier: u32) -> f64 { cfg().sizes.get(tier as usize).map_or(1.0, |s| s.vis) }
pub fn leaf_scale(pct: f64, tier: u32) -> f64 { (0.22 + 0.78 * smooth(0.0, 0.85, pct)) * (1.0 + (vis(tier) - 1.0) * 0.5) }
pub fn fruit_scale(pct: f64, tier: u32) -> f64 { smooth(0.5, 1.0, pct).max(0.01) * vis(tier) }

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
#[no_mangle] pub unsafe extern "C" fn core_inventory(op: u32, p: *const u8, n: usize, arg: f64) -> *const u8 {
    let s = std::str::from_utf8(std::slice::from_raw_parts(p, n)).unwrap_or("");
    set_out(inventory_op(op, s, arg).unwrap_or_default())
}
#[no_mangle] pub extern "C" fn core_sell_price(crop: u32, m: i32, sz: u32) -> i32 { sell_price(crop as usize, m, sz) }
#[no_mangle] pub extern "C" fn core_watered_after(w: u32, rainy: u32) -> u32 { watered_after(w != 0, rainy != 0) as u32 }
#[no_mangle] pub extern "C" fn core_growth(g: f64, dt: f64, speed: f64, w: u32) -> f64 { growth_step(g, dt, speed, w != 0) }
#[no_mangle] pub extern "C" fn core_growth_pct(g: f64, dur: f64) -> f64 { growth_pct(g, dur) }
#[no_mangle] pub extern "C" fn core_leaf_scale(pct: f64, tier: u32) -> f64 { leaf_scale(pct, tier) }
#[no_mangle] pub extern "C" fn core_fruit_scale(pct: f64, tier: u32) -> f64 { fruit_scale(pct, tier) }
#[no_mangle] pub extern "C" fn core_lightning_boost(crop: u32) -> f64 { cfg().crops[crop as usize].dur * 0.04 }
#[no_mangle] pub extern "C" fn core_mut_chance(kaca: u32, badai: u32, l: f64) -> f64 { mut_chance(kaca != 0, badai != 0, l) }
#[no_mangle] pub extern "C" fn core_roll_mutation(r1: f64, r2: f64, kaca: u32, badai: u32, l: f64) -> i32 { roll_mutation(r1, r2, kaca != 0, badai != 0, l) }
#[no_mangle] pub extern "C" fn core_roll_size(r: f64, l: f64) -> u32 { roll_size(r, l) }
#[no_mangle] pub extern "C" fn core_item_rank(m: i32, sz: u32, kg: f64) -> f64 { item_rank(m, sz, kg) }
#[no_mangle] pub extern "C" fn core_item_luck(m: i32, sz: u32) -> f64 { item_luck(m, sz) }
#[no_mangle] pub extern "C" fn core_item_buff(m: i32, sz: u32) -> f64 { item_buff(m, sz) }
#[no_mangle] pub extern "C" fn core_item_kg(crop: u32, m: i32, sz: u32, r: f64) -> f64 { item_kg(crop as usize, m, sz, r) }

// ---------- slot tas & misi bertingkat ----------
/// Bebas slot dan tidak pernah dikeluarkan otomatis: mutasi tier 4+ (Neon..Prismatic)
/// atau tanaman Rahasia ke atas (grade 2). grade: 0 biasa, 1 misi, 2 rahasia/legend/mythic/dewa.
#[no_mangle] pub extern "C" fn core_tas_kebal(tier: u32, grade: u32) -> u32 { (tier >= 4 || grade >= 2) as u32 }
/// Target tingkat ke-t: awal x (1, 3, 6, 10, ...), jadi selalu ada tingkat berikutnya.
#[no_mangle] pub extern "C" fn core_misi_target(awal: f64, t: u32) -> f64 { awal * ((t as f64 + 1.0) * (t as f64 + 2.0) / 2.0) }
/// Hadiah koin naik per tingkat, dibatasi 10x agar ekonomi tidak jebol.
#[no_mangle] pub extern "C" fn core_misi_hadiah(awal: f64, t: u32) -> f64 { (awal * (1.0 + t as f64 * 0.5).min(10.0)).round() }

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn abi_cocok_bridge() {
        assert!(include_str!("../../js/rust_bridge.js").contains(&format!("const ABI = {};", ABI_VERSION)));
    }
    #[test] fn tas_urut_dan_buang() {
        let bag = r#"{"bag":[{"id":1,"crop":"sawi","kg":1},{"id":2,"crop":"sawi","mut":"emas","sz":1,"kg":1},{"id":3,"crop":"sawi","kg":1}],"display":[2,null]}"#;
        assert_eq!(inventory_op(0, bag, 0.0).unwrap(), "[2,1,3]");
        assert_eq!(inventory_op(1, bag, 0.0).unwrap(), "1");
        assert_eq!(inventory_op(0, bag, 3.0).unwrap(), "[]");
        assert_eq!(sell_price(0, -1, 0), 10);
    }
    #[test] fn pertumbuhan() {
        assert_eq!(growth_step(0.0, 0.1, 3.0, false), 0.30000000000000004);
        assert_eq!(growth_step(1.0, 0.1, 1.0, true), 1.0 + 0.1 * 1.0 * 2.0);
        assert!(watered_after(false, true) && !watered_after(false, false));
        assert_eq!(growth_pct(30.0, 20.0), 1.0);
        assert!(leaf_scale(0.0, 0) > 0.21 && fruit_scale(0.0, 0) == 0.01);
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

// ---------- pengatur resolusi adaptif (dipanggil 1x per detik) ----------
static mut SLOW: u32 = 0;
static mut GOOD: u32 = 0;
static mut COOL: u32 = 0;

/// Mengembalikan pixel ratio baru. Turun hanya bila 2 detik berturut-turut berat
/// (satu sentakan sesaat diabaikan), naik lagi setelah 8 detik lega dan tidak badai.
#[no_mangle]
pub extern "C" fn core_governor(ms: f64, cap: f64, storm: u32, ratio: f64, base: f64, min: f64) -> f64 {
    let step = 1000.0 / cap.max(1.0);
    let (slow, fast) = if cap >= 60.0 { (24.0, 18.5) } else { (step * 1.2, step * 1.05) };
    unsafe {
        COOL = COOL.saturating_sub(1);
        if ms > slow {
            GOOD = 0;
            SLOW += 1;
            if SLOW >= 2 && COOL == 0 && ratio > min {
                SLOW = 0;
                COOL = 4;
                return (ratio - 0.25).max(min);
            }
        } else if ms < fast && storm == 0 {
            SLOW = 0;
            GOOD += 1;
            if GOOD >= 8 && COOL == 0 && ratio < base {
                GOOD = 0;
                COOL = 6;
                return (ratio + 0.25).min(base);
            }
        } else {
            SLOW = 0;
            GOOD = 0;
        }
    }
    ratio
}

// ---------- jalur tetes air di kaca layar (p = 0..1) ----------
#[no_mangle]
pub extern "C" fn core_air_x(p: f64, seed: f64) -> f64 {
    (p * 9.0 + seed).sin() + (p * 23.0 + seed * 2.0).sin() * 0.35
}
/// Jarak turun: tertahan lalu meluncur, tetapi tidak pernah naik.
#[no_mangle]
pub extern "C" fn core_air_y(p: f64) -> f64 {
    let w = core::f64::consts::TAU * 3.0;
    p - (p * w).sin() * 0.8 / w
}

/// Peluang (persen) satu mutasi dari sekali tanam: peluang mutasi x porsi bobotnya.
#[no_mangle]
pub extern "C" fn core_peluang(bobot: f64, total: f64, peluang_mutasi: f64) -> f64 {
    if total <= 0.0 { 0.0 } else { 100.0 * peluang_mutasi * bobot / total }
}

// ---------- Bobi, jual mutasi, panen bertahap, kartu pamer ----------
/// Hama baru diburu setelah 2,5 detik berada di kebun.
#[no_mangle] pub extern "C" fn core_bobi_incar(lama: f64) -> u32 { (lama >= 2.5) as u32 }
/// Berlian saat menjual hasil mutasi tier tinggi.
#[no_mangle] pub extern "C" fn core_berlian(tier: u32) -> u32 { match tier { 5 => 1, 6 => 2, t if t >= 7 => 4, _ => 0 } }
/// Petak per gelombang panen massal.
#[no_mangle] pub extern "C" fn core_panen_batch(sisa: u32) -> u32 { ((sisa + 29) / 30).max(1) }

const N_PARTIKEL: usize = 90;
static mut PARTIKEL: [f32; N_PARTIKEL * 3] = [0.0; N_PARTIKEL * 3];
/// Posisi partikel yang berputar naik mengelilingi tanaman di kartu.
#[no_mangle] pub extern "C" fn core_kartu_partikel(t: f64, r: f64, tinggi: f64) -> *const f32 {
    unsafe {
        let buf = &mut *std::ptr::addr_of_mut!(PARTIKEL);
        for (i, p) in buf.chunks_exact_mut(3).enumerate() {
            let k = i as f64 / N_PARTIKEL as f64;
            let naik = (k * 7.0 + t * 0.12).fract();
            let a = k * 97.0 + t * (0.35 + k * 0.4);
            let jari = r * (0.65 + 0.35 * (k * 41.0).sin().abs());
            p[0] = (a.cos() * jari) as f32;
            p[1] = (naik * tinggi) as f32;
            p[2] = (a.sin() * jari) as f32;
        }
        buf.as_ptr()
    }
}
