use serde_json::Value;
use sqlx::{Sqlite, SqlitePool, Transaction};
const KEY: &str = "business_category";
pub fn validate(profile: &Value) -> Result<String, String> {
    let category = profile
        .get("category")
        .and_then(Value::as_str)
        .unwrap_or("Fotokopi & Print")
        .trim();
    if category.is_empty()
        || category.chars().count() > 100
        || category.chars().any(char::is_control)
    {
        return Err("Kategori usaha harus berisi 1-100 karakter.".into());
    }
    Ok(category.to_owned())
}
pub async fn load(pool: &SqlitePool) -> Result<String, String> {
    let raw: Option<String> = sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key=?")
        .bind(KEY)
        .fetch_optional(pool)
        .await
        .map_err(|_| "Kategori usaha belum dapat dibaca.")?;
    Ok(raw
        .and_then(|text| serde_json::from_str::<String>(&text).ok())
        .unwrap_or_else(|| "Fotokopi & Print".into()))
}
pub async fn save(tx: &mut Transaction<'_, Sqlite>, category: &str) -> Result<(), String> {
    sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES(?,?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at=excluded.updated_at").bind(KEY).bind(serde_json::json!(category).to_string()).execute(&mut **tx).await.map_err(|_|"Kategori usaha gagal disimpan.")?;
    Ok(())
}
#[cfg(test)]
mod tests {
    #[test]
    fn category_defaults_validates_and_persists_atomically() {
        tauri::async_runtime::block_on(async {
            let pool = sqlx::sqlite::SqlitePoolOptions::new()
                .max_connections(1)
                .connect("sqlite::memory:")
                .await
                .unwrap();
            sqlx::query("CREATE TABLE app_settings(key TEXT PRIMARY KEY,value_json TEXT NOT NULL,updated_at TEXT NOT NULL)").execute(&pool).await.unwrap();
            assert_eq!(super::load(&pool).await.unwrap(), "Fotokopi & Print");
            assert!(super::validate(&serde_json::json!({"category":""})).is_err());
            assert!(super::validate(&serde_json::json!({"category":"x".repeat(101)})).is_err());
            let category =
                super::validate(&serde_json::json!({"category":" Percetakan "})).unwrap();
            let mut tx = pool.begin().await.unwrap();
            super::save(&mut tx, &category).await.unwrap();
            tx.commit().await.unwrap();
            assert_eq!(super::load(&pool).await.unwrap(), "Percetakan");
            let mut tx = pool.begin().await.unwrap();
            super::save(&mut tx, "Lainnya").await.unwrap();
            tx.rollback().await.unwrap();
            assert_eq!(super::load(&pool).await.unwrap(), "Percetakan");
            pool.close().await;
        })
    }
}
