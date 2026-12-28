pub fn timestamp() -> String {
    chrono::Local::now().format("%Y-%m-%d_%H-%M-%S%z").to_string()
}

pub fn name(prefix: &str, extension: &str, id: &str) -> String {
    format!("{prefix}-{}-{id}.{extension}", timestamp())
}

#[cfg(test)]
mod tests {
    #[test]
    fn includes_readable_time_and_preserves_unique_id() {
        let name = super::name("NotaCopy-QA", "notacopy", "operation-123");
        let stamp = name.strip_prefix("NotaCopy-QA-").unwrap().strip_suffix("-operation-123.notacopy").unwrap();
        assert!(chrono::DateTime::parse_from_str(stamp, "%Y-%m-%d_%H-%M-%S%z").is_ok());
        assert!(!name.contains(':'));
    }
}
