use serde_json::{json, Value};
use sqlx::{SqliteConnection, SqlitePool};
use std::collections::HashSet;

fn number(value: &Value) -> Option<i64> {
    let digits = value.as_str()?.strip_prefix("DRF-")?;
    if digits.len() < 6 || !digits.bytes().all(|c| c.is_ascii_digit()) { return None; }
    digits.parse::<i64>().ok().filter(|n| *n > 0)
}
async fn next(connection: &mut SqliteConnection) -> Result<i64, String> {
    let stored: Option<String> = sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='draft_sequence'")
        .fetch_optional(&mut *connection).await.map_err(|e|e.to_string())?;
    let highest: Option<i64> = sqlx::query_scalar("SELECT MAX(CAST(substr(json_extract(value_json,'$.draftNumber'),5) AS INTEGER)) FROM app_settings WHERE key LIKE 'transaction:%' AND json_valid(value_json)")
        .fetch_one(&mut *connection).await.map_err(|e|e.to_string())?;
    let value = stored.and_then(|s|s.parse::<i64>().ok()).unwrap_or(0).max(highest.unwrap_or(0))
        .checked_add(1).ok_or("Nomor draft sudah mencapai batas.")?;
    sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES('draft_sequence',?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json")
        .bind(value.to_string()).execute(connection).await.map_err(|e|e.to_string())?;
    Ok(value)
}
pub async fn prepare(connection: &mut SqliteConnection, transaction: &mut Value, original_id: &str) -> Result<(),String> {
    let old: Option<String> = sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key=?")
        .bind(format!("transaction:{original_id}")).fetch_optional(&mut *connection).await.map_err(|e|e.to_string())?;
    let existing = old.and_then(|s|serde_json::from_str::<Value>(&s).ok()).and_then(|v|number(&v["draftNumber"]));
    transaction.as_object_mut().ok_or("Data nota tidak valid.")?.remove("draftNumber");
    if let Some(reference) = existing { transaction["draftNumber"] = json!(format!("DRF-{reference:06}")); }
    else if transaction["draft"] == true { transaction["draftNumber"] = json!(format!("DRF-{:06}",next(connection).await?)); }
    Ok(())
}
// Add references without changing invoice IDs, amounts, payment snapshots or dates.
// Current rows precede imported rows, so restore collisions only renumber imported drafts.
pub async fn ensure(pool: &SqlitePool) -> Result<(),String> {
    let mut tx=pool.begin().await.map_err(|e|e.to_string())?;
    let rows:Vec<(String,String)>=sqlx::query_as("SELECT key,value_json FROM app_settings WHERE key LIKE 'transaction:%' ORDER BY rowid")
        .fetch_all(&mut *tx).await.map_err(|e|e.to_string())?;
    let mut used=HashSet::new();
    for (key,raw) in rows {
        let mut value:Value=serde_json::from_str(&raw).map_err(|e|e.to_string())?;
        let reference=number(&value["draftNumber"]);
        let unique=reference.is_some_and(|n|used.insert(n));
        if value["draft"]==true && !unique {
            let reference=next(&mut tx).await?;
            value["draftNumber"]=json!(format!("DRF-{reference:06}"));used.insert(reference);
            sqlx::query("UPDATE app_settings SET value_json=? WHERE key=?").bind(value.to_string()).bind(key).execute(&mut *tx).await.map_err(|e|e.to_string())?;
        }
    }
    tx.commit().await.map_err(|e|e.to_string())
}

#[cfg(test)]
mod tests {
 use super::*;
 #[test]
 fn stable_reference_backfill_retry_and_import_collision() {
  tauri::async_runtime::block_on(async {
   let pool=SqlitePool::connect("sqlite::memory:").await.unwrap();
   sqlx::query("CREATE TABLE app_settings(key TEXT PRIMARY KEY,value_json TEXT,updated_at TEXT)").execute(&pool).await.unwrap();
   for (id,reference) in [("current",Some("DRF-000001")),("imported",Some("DRF-000001")),("legacy",None)] {
    sqlx::query("INSERT INTO app_settings VALUES(?,?,'original-date')").bind(format!("transaction:{id}")).bind(json!({"id":id,"draft":true,"draftNumber":reference,"payments":[],"amount":1500}).to_string()).execute(&pool).await.unwrap();
   }
   ensure(&pool).await.unwrap();ensure(&pool).await.unwrap();
   let rows:Vec<String>=sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key LIKE 'transaction:%' ORDER BY rowid").fetch_all(&pool).await.unwrap();
   let rows:Vec<Value>=rows.iter().map(|s|serde_json::from_str(s).unwrap()).collect();
   assert_eq!(rows[0]["draftNumber"],"DRF-000001");assert_eq!(rows[1]["draftNumber"],"DRF-000002");assert_eq!(rows[2]["draftNumber"],"DRF-000003");
   let mut tx=pool.begin().await.unwrap();let mut final_note=json!({"id":"current","draft":false});prepare(&mut tx,&mut final_note,"current").await.unwrap();assert_eq!(final_note["draftNumber"],"DRF-000001");
   let mut new_note=json!({"id":"copy","draft":true,"draftNumber":"DRF-000001"});prepare(&mut tx,&mut new_note,"copy").await.unwrap();assert_eq!(new_note["draftNumber"],"DRF-000004");tx.commit().await.unwrap();
   assert!(rows.iter().all(|v|v["amount"]==1500));
   pool.close().await;
  });
 }
}
