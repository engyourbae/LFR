//! Inti Rust Luti'O Farmstead. V1: fondasi saja, belum ada logika game.

/// Versi kontrak antara Rust dan js/rust_bridge.js. Naikkan jika ekspor berubah.
pub const ABI_VERSION: u32 = 1;

#[no_mangle]
pub extern "C" fn core_abi_version() -> u32 {
    ABI_VERSION
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn abi_version_cocok_dengan_bridge() {
        let bridge = include_str!("../../js/rust_bridge.js");
        assert!(bridge.contains(&format!("const ABI = {};", core_abi_version())));
    }
}
