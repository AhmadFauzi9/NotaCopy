use super::*;
use sqlx::sqlite::SqlitePoolOptions;

#[test]
fn explicit_ranges_reject_overlap_and_preserve_legacy() {
    assert!(validate_catalog_ranges(&serde_json::json!({"services":[{"tiers":[{"minimumQuantity":1,"price":330},{"minimumQuantity":100,"price":300}]}]})).is_ok());
    for tiers in [
        serde_json::json!([{"minimumQuantity":1,"maximumQuantity":99,"price":330},{"minimumQuantity":50,"maximumQuantity":null,"price":300}]),
        serde_json::json!([{"minimumQuantity":1,"maximumQuantity":0,"price":330}]),
        serde_json::json!([{"minimumQuantity":1,"maximumQuantity":"99","price":330}]),
        serde_json::json!([{"minimumQuantity":1,"maximumQuantity":null,"price":330},{"minimumQuantity":100,"maximumQuantity":499,"price":300}]),
    ] {
        assert!(
            validate_catalog_ranges(&serde_json::json!({"services":[{"tiers":tiers}]})).is_err()
        );
    }
}

#[test]
fn v4_backup_upgrades_ranges_without_changing_source_or_old_prices() {
    tauri::async_runtime::block_on(async {
        let directory = tests::test_directory("ranges-v4");
        let source_path = directory.join("source.db");
        let source = SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(
                sqlx::sqlite::SqliteConnectOptions::new()
                    .filename(&source_path)
                    .create_if_missing(true),
            )
            .await
            .unwrap();
        for sql in [
            include_str!("../migrations/001_initial.sql"),
            include_str!("../migrations/002_business_profile_logo.sql"),
            include_str!("../migrations/003_receipt_custom_dimensions.sql"),
            include_str!("../migrations/004_transaction_trash.sql"),
        ] {
            sqlx::raw_sql(sql).execute(&source).await.unwrap();
        }
        sqlx::raw_sql("INSERT INTO services(id,code,name,category,unit,kind,created_at,updated_at) VALUES('copy','FC','Fotokopi','Fotokopi','lembar','copy','old','old'); INSERT INTO service_prices(id,service_id,one_side_price,two_side_price,updated_at) VALUES('p','copy',330,380,'old'); INSERT INTO price_tiers(id,service_price_id,minimum_quantity,one_side_price,two_side_price) VALUES('t','p',1,300,350); INSERT INTO app_settings(key,value_json,updated_at) VALUES('catalog','{\"services\":[]}', 'old');").execute(&source).await.unwrap();
        let backup_path = directory.join("v4.sqlite");
        backup::create_snapshot(&source, &backup_path)
            .await
            .unwrap();
        backup::write_manifest_for(&backup_path, "manual").unwrap();
        let manifest_path = backup::manifest_path(&backup_path);
        let mut manifest: Value =
            serde_json::from_slice(&std::fs::read(&manifest_path).unwrap()).unwrap();
        manifest["schemaVersion"] = serde_json::json!(4);
        std::fs::write(&manifest_path, manifest.to_string()).unwrap();
        let before = std::fs::read(&backup_path).unwrap();
        let target = SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(
                sqlx::sqlite::SqliteConnectOptions::new()
                    .filename(directory.join("target.db"))
                    .create_if_missing(true),
            )
            .await
            .unwrap();
        tests::migrate(&target).await;
        backup::restore_snapshot(&target, &backup_path)
            .await
            .unwrap();
        let rate: (i64, Option<i64>, i64) = sqlx::query_as(
            "SELECT one_side_price, maximum_quantity, explicit_range FROM price_tiers WHERE id='t'",
        )
        .fetch_one(&target)
        .await
        .unwrap();
        assert_eq!(rate, (300, None, 0));
        assert_eq!(before, std::fs::read(&backup_path).unwrap());
        assert!(sqlx::query("PRAGMA foreign_key_check")
            .fetch_all(&target)
            .await
            .unwrap()
            .is_empty());
        source.close().await;
        target.close().await;
        std::fs::remove_dir_all(directory).unwrap();
    });
}
