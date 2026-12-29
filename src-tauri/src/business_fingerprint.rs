//! Logical business content, not file bytes/WAL/layout or backup bookkeeping.
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use sqlx::{Column, Row, SqlitePool, TypeInfo, ValueRef};
fn clean(value: &mut Value) {
    match value {
        Value::Object(map) => {
            for key in ["updatedAt", "updated_at"] {
                map.remove(key);
            }
            for v in map.values_mut() {
                clean(v);
            }
        }
        Value::Array(values) => {
            for v in values {
                clean(v);
            }
        }
        _ => {}
    }
}
pub async fn fingerprint(pool: &SqlitePool) -> Result<String, String> {
    let mut transaction = pool
        .begin()
        .await
        .map_err(|_| "Data usaha belum dapat diperiksa.")?;
    let mut data = serde_json::Map::new();
    for table in [
        "paper_sizes",
        "services",
        "service_prices",
        "price_tiers",
        "customers",
        "business_profile",
        "receipt_settings",
        "transactions",
        "transaction_items",
        "payments",
        "transaction_history",
        "issued_invoice_numbers",
        "app_settings",
    ] {
        let exists: i64 =
            sqlx::query_scalar("SELECT count(*) FROM sqlite_master WHERE type='table' AND name=?")
                .bind(table)
                .fetch_one(&mut *transaction)
                .await
                .map_err(|_| "Daftar data usaha tidak dapat dibaca.")?;
        if exists == 0 {
            continue;
        }
        // Identifier is exclusively from the static business-table allowlist above, never user input.
        let rows = sqlx::query(sqlx::AssertSqlSafe(format!(
            "SELECT * FROM {table} ORDER BY {}",
            if table == "app_settings" {
                "key"
            } else if table == "issued_invoice_numbers" {
                "invoice_number"
            } else {
                "id"
            }
        )))
        .fetch_all(&mut *transaction)
        .await
        .map_err(|_| "Data usaha tidak dapat dibaca.")?;
        let mut values = Vec::new();
        for row in rows {
            if table == "app_settings" {
                let key: String = row.try_get("key").map_err(|_| "Pengaturan tidak valid.")?;
                if !key.starts_with("purged_draft:")
                    && !key.starts_with("transaction:")
                    && !key.starts_with("invoice_sequence:")
                    && ![
                        "catalog",
                        "app_preferences",
                        "business_category",
                        "invoice_prefix",
                        "invoice_sequence",
                        "invoice_workspace",
                        "draft_sequence",
                    ]
                    .contains(&key.as_str())
                {
                    continue;
                }
                let raw: String = row
                    .try_get("value_json")
                    .map_err(|_| "Pengaturan tidak valid.")?;
                let mut value: Value =
                    serde_json::from_str(&raw).map_err(|_| "Data usaha tidak valid.")?;
                clean(&mut value);
                values.push(json!([key, value]));
                continue;
            }
            let mut value = serde_json::Map::new();
            for col in row.columns() {
                if col.name() == "updated_at" {
                    continue;
                }
                let raw = row
                    .try_get_raw(col.ordinal())
                    .map_err(|_| "Data usaha tidak valid.")?;
                let field = if raw.is_null() {
                    Value::Null
                } else if raw.type_info().name() == "INTEGER" {
                    json!(row
                        .try_get::<i64, _>(col.ordinal())
                        .map_err(|_| "Angka usaha tidak valid.")?)
                } else if raw.type_info().name() == "REAL" {
                    json!(row
                        .try_get::<f64, _>(col.ordinal())
                        .map_err(|_| "Ukuran usaha tidak valid.")?)
                } else {
                    json!(row
                        .try_get::<String, _>(col.ordinal())
                        .map_err(|_| "Teks usaha tidak valid.")?)
                };
                value.insert(col.name().into(), field);
            }
            values.push(Value::Object(value));
        }
        data.insert(table.into(), json!(values));
    }
    transaction
        .commit()
        .await
        .map_err(|_| "Pemeriksaan data usaha belum selesai.")?;
    let hash = Sha256::digest(serde_json::to_vec(&data).map_err(|_| "Data usaha tidak valid.")?);
    Ok(hash.iter().map(|b| format!("{b:02x}")).collect())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn ignores_backup_and_scheduler_metadata_but_detects_business_changes() {
        tauri::async_runtime::block_on(async {
            let dir = crate::tests::test_directory("business-fingerprint");
            let pool = crate::tests::test_pool(&dir.join("data.sqlite")).await;
            crate::tests::migrate(&pool).await;
            let before = fingerprint(&pool).await.unwrap();
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES ('backup:last','{}','now'),('drive:schedule','{}','now'),('drive:history','[]','now')").execute(&pool).await.unwrap();
            assert_eq!(before, fingerprint(&pool).await.unwrap());
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES ('catalog','{\"services\":[]}', 'now')").execute(&pool).await.unwrap();
            let catalog = fingerprint(&pool).await.unwrap();
            assert_ne!(before, catalog);
            sqlx::query("UPDATE app_settings SET updated_at='later'")
                .execute(&pool)
                .await
                .unwrap();
            assert_eq!(catalog, fingerprint(&pool).await.unwrap());
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES ('transaction:qa','{\"id\":\"qa\",\"total\":250,\"updatedAt\":\"a\"}', 'now')").execute(&pool).await.unwrap();
            let note = fingerprint(&pool).await.unwrap();
            assert_ne!(note, catalog);
            sqlx::query("UPDATE app_settings SET value_json='{\"id\":\"qa\",\"total\":250,\"updatedAt\":\"b\"}' WHERE key='transaction:qa'").execute(&pool).await.unwrap();
            assert_eq!(note, fingerprint(&pool).await.unwrap());
            sqlx::query("UPDATE app_settings SET value_json='{\"id\":\"qa\",\"total\":350}' WHERE key='transaction:qa'").execute(&pool).await.unwrap();
            assert_ne!(note, fingerprint(&pool).await.unwrap());
            pool.close().await;
            let _ = std::fs::remove_dir_all(dir);
        });
    }
    #[test]
    fn category_and_period_numbering_are_business_changes() {
        tauri::async_runtime::block_on(async {
            let dir=crate::tests::test_directory("category-period-fingerprint");
            let pool=crate::tests::test_pool(&dir.join("data.sqlite")).await;
            crate::tests::migrate(&pool).await;
            let before=fingerprint(&pool).await.unwrap();
            let mut tx=pool.begin().await.unwrap();
            crate::business_category::save(&mut tx,"Percetakan").await.unwrap();tx.commit().await.unwrap();
            let category=fingerprint(&pool).await.unwrap();assert_ne!(before,category);
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES('invoice_sequence:monthly:NC:202612','2','now')").execute(&pool).await.unwrap();
            assert_ne!(category,fingerprint(&pool).await.unwrap());
            pool.close().await;let _=std::fs::remove_dir_all(dir);
        });
    }

}
