use chrono::NaiveDate;
use serde_json::Value;
use sqlx::{Sqlite, Transaction};
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Method {
    Continuous,
    Daily,
    Monthly,
    Yearly,
}
impl Method {
    pub fn parse(value: Option<&str>) -> Result<Self, String> {
        match value.unwrap_or("continuous") {
            "continuous" => Ok(Self::Continuous),
            "daily" => Ok(Self::Daily),
            "monthly" => Ok(Self::Monthly),
            "yearly" => Ok(Self::Yearly),
            _ => Err("Metode reset nomor tidak valid.".into()),
        }
    }
    pub fn name(self) -> &'static str {
        match self {
            Self::Continuous => "continuous",
            Self::Daily => "daily",
            Self::Monthly => "monthly",
            Self::Yearly => "yearly",
        }
    }
}
pub fn scope(prefix: &str, method: Method, date: NaiveDate) -> (String, String) {
    let period = match method {
        Method::Continuous => String::new(),
        Method::Daily => date.format("%Y%m%d").to_string(),
        Method::Monthly => date.format("%Y%m").to_string(),
        Method::Yearly => date.format("%Y").to_string(),
    };
    if method == Method::Continuous {
        (prefix.into(), "invoice_sequence".into())
    } else {
        (
            format!("{prefix}-{period}"),
            format!("invoice_sequence:{}:{prefix}:{period}", method.name()),
        )
    }
}
pub async fn next_at(tx: &mut Transaction<'_, Sqlite>, date: NaiveDate) -> Result<String, String> {
    let prefix: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='invoice_prefix'")
            .fetch_optional(&mut **tx)
            .await
            .map_err(|e| e.to_string())?;
    let prefix = prefix
        .and_then(|raw| serde_json::from_str::<String>(&raw).ok())
        .unwrap_or_else(|| "NC".into());
    let prefs: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='app_preferences'")
            .fetch_optional(&mut **tx)
            .await
            .map_err(|e| e.to_string())?;
    let prefs = prefs
        .and_then(|raw| serde_json::from_str::<Value>(&raw).ok())
        .unwrap_or(Value::Null);
    let method = Method::parse(prefs.get("invoiceResetMethod").and_then(Value::as_str))?;
    let (stem, key) = scope(&prefix, method, date);
    let stored: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key=?")
            .bind(&key)
            .fetch_optional(&mut **tx)
            .await
            .map_err(|e| e.to_string())?;
    let mut sequence = stored
        .and_then(|raw| serde_json::from_str::<i64>(&raw).ok())
        .unwrap_or(1)
        .max(1);
    loop {
        let candidate = format!("{stem}-{sequence:08}");
        let exists:i64=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM transactions WHERE invoice_number=? UNION ALL SELECT 1 FROM issued_invoice_numbers WHERE invoice_number=?)").bind(&candidate).bind(&candidate).fetch_one(&mut **tx).await.map_err(|e|e.to_string())?;
        if exists == 0 {
            let next = sequence
                .checked_add(1)
                .ok_or("Nomor nota mencapai batas maksimum")?;
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES(?,?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at=excluded.updated_at").bind(&key).bind(serde_json::json!(next).to_string()).execute(&mut **tx).await.map_err(|e|e.to_string())?;
            return Ok(candidate);
        }
        sequence = sequence
            .checked_add(1)
            .ok_or("Nomor nota mencapai batas maksimum")?;
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn periods_roll_over_and_keep_counter_scopes_separate() {
        let dec = NaiveDate::from_ymd_opt(2026, 12, 31).unwrap();
        let jan = NaiveDate::from_ymd_opt(2027, 1, 1).unwrap();
        assert_eq!(
            scope("NC", Method::Continuous, dec),
            scope("NC", Method::Continuous, jan)
        );
        assert_eq!(scope("NC", Method::Daily, dec).0, "NC-20261231");
        assert_eq!(scope("NC", Method::Monthly, jan).0, "NC-202701");
        assert_eq!(scope("NC", Method::Yearly, jan).0, "NC-2027");
        assert_ne!(
            scope("NC", Method::Daily, dec).1,
            scope("NC", Method::Daily, jan).1
        );
        assert!(Method::parse(Some("invalid")).is_err());
    }
    #[test]
    fn sqlite_period_allocation_rolls_back_skips_reserved_numbers_and_resumes_scopes() {
        tauri::async_runtime::block_on(async {
            let pool = sqlx::sqlite::SqlitePoolOptions::new()
                .max_connections(1)
                .connect("sqlite::memory:")
                .await
                .unwrap();
            for sql in ["CREATE TABLE app_settings(key TEXT PRIMARY KEY,value_json TEXT NOT NULL,updated_at TEXT)","CREATE TABLE transactions(invoice_number TEXT UNIQUE)","CREATE TABLE issued_invoice_numbers(invoice_number TEXT PRIMARY KEY)"]{sqlx::query(sql).execute(&pool).await.unwrap();}
            let dec = NaiveDate::from_ymd_opt(2026, 12, 31).unwrap();
            let jan = NaiveDate::from_ymd_opt(2027, 1, 1).unwrap();
            sqlx::query(r#"INSERT INTO app_settings(key,value_json) VALUES('invoice_sequence','42'),('app_preferences','{"invoiceResetMethod":"monthly"}')"#).execute(&pool).await.unwrap();
            let mut tx = pool.begin().await.unwrap();
            assert_eq!(next_at(&mut tx, dec).await.unwrap(), "NC-202612-00000001");
            tx.rollback().await.unwrap();
            let mut tx = pool.begin().await.unwrap();
            assert_eq!(next_at(&mut tx, dec).await.unwrap(), "NC-202612-00000001");
            tx.commit().await.unwrap();
            sqlx::query("INSERT INTO issued_invoice_numbers VALUES('NC-202612-00000002')")
                .execute(&pool)
                .await
                .unwrap();
            let mut tx = pool.begin().await.unwrap();
            assert_eq!(next_at(&mut tx, dec).await.unwrap(), "NC-202612-00000003");
            tx.commit().await.unwrap();
            let mut tx = pool.begin().await.unwrap();
            assert_eq!(next_at(&mut tx, jan).await.unwrap(), "NC-202701-00000001");
            tx.commit().await.unwrap();
            let mut tx = pool.begin().await.unwrap();
            assert_eq!(next_at(&mut tx, dec).await.unwrap(), "NC-202612-00000004");
            tx.commit().await.unwrap();
            sqlx::query(r#"UPDATE app_settings SET value_json='{"invoiceResetMethod":"continuous"}' WHERE key='app_preferences'"#).execute(&pool).await.unwrap();
            let mut tx = pool.begin().await.unwrap();
            assert_eq!(next_at(&mut tx, jan).await.unwrap(), "NC-00000042");
            tx.commit().await.unwrap();
            pool.close().await;
        })
    }
}
