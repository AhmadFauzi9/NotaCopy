#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    #[cfg(target_os="windows")]
    if let Some(code)=notacopy_lib::background_entry(){std::process::exit(code)}
    notacopy_lib::run();
}
