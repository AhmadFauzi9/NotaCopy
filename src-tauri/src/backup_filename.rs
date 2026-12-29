pub fn timestamp() -> String {
    chrono::Local::now().format("%Y-%m-%d_%H-%M-%S-%3f").to_string()
}

pub fn name(_prefix: &str, extension: &str, _id: &str) -> String {
    format!("NotaCopy_{}.{extension}", timestamp())
}

/// Remote metadata is untrusted: preserve the original filename, never a remote path.
pub fn downloaded_name(name: &str) -> Result<&str, String> {
    let stem = name.split('.').next().unwrap_or("").to_ascii_uppercase();
    let reserved = matches!(stem.as_str(), "CON" | "PRN" | "AUX" | "NUL")
        || (stem.len() == 4
            && (stem.starts_with("COM") || stem.starts_with("LPT"))
            && matches!(stem.as_bytes()[3], b'1'..=b'9'));
    if name.is_empty()
        || !name.to_ascii_lowercase().ends_with(".notacopy")
        || name.ends_with([' ', '.'])
        || name.chars().any(|c| c.is_control() || "<>:\"/\\|?*".contains(c))
        || reserved
    {
        return Err("Nama file backup di Drive tidak valid. Periksa nama file aslinya.".into());
    }
    Ok(name)
}

#[cfg(test)]
mod tests {
    #[test]
    fn downloaded_backup_keeps_original_timestamp_and_legacy_name() {
        for original in ["NotaCopy_2026-12-29_12-54.notacopy", "NotaCopy_2026-12-29_12-54-01-123.notacopy", "NotaCopy-QA-perangkat-lama.notacopy"] {
            assert_eq!(super::downloaded_name(original).unwrap(), original);
        }
        for invalid in ["../backup.notacopy", "..\\backup.notacopy", "C:\\backup.notacopy", "backup.notacopy:stream", "backup\n.notacopy", "CON.notacopy", "LPT1.notacopy", "backup.json", "backup.notacopy "] {
            assert!(super::downloaded_name(invalid).is_err(), "{invalid}");
        }
    }
    #[test]
    fn includes_readable_time_and_preserves_unique_id() {
        let name = super::name("NotaCopy-QA", "notacopy", "operation-123");
        let stamp = name.strip_prefix("NotaCopy_").unwrap().strip_suffix(".notacopy").unwrap();
        assert!(chrono::NaiveDateTime::parse_from_str(stamp, "%Y-%m-%d_%H-%M-%S-%3f").is_ok());
        assert!(!name.contains("operation"));
        assert!(!name.contains(':'));
    }
}
