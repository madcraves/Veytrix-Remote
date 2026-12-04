//! Minimal, non-privileged native core boundary for VEYTRIX Remote.
//!
//! No screen capture, input injection, networking, persistence, or background
//! access is implemented in this foundation crate.

use std::ffi::c_char;

/// Returns a static, NUL-terminated version string owned by the library.
///
/// The pointer remains valid for the lifetime of the loaded library.
#[no_mangle]
pub extern "C" fn veytrix_core_version() -> *const c_char {
    static VERSION: &[u8] = b"VEYTRIX native core 0.1.0\0";
    VERSION.as_ptr().cast()
}

/// Returns 1 when the native library is loaded and callable.
#[no_mangle]
pub extern "C" fn veytrix_core_health() -> u32 {
    1
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn health_reports_ready() {
        assert_eq!(veytrix_core_health(), 1);
    }

    #[test]
    fn version_pointer_is_not_null() {
        assert!(!veytrix_core_version().is_null());
    }
}
