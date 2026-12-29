use serde_json::{json, Value};
use sqlx::SqlitePool;

pub enum Action {
    Trash(Option<String>),
    Restore,
    Purge(String),
}

pub async fn apply(pool: &SqlitePool, id: &str, action: Action) -> Result<(), String> {
    let mut tx = pool.begin().await.map_err(|e| e.to_string())?;
    let stored: Option<(i64, Option<String>)> =
        sqlx::query_as("SELECT is_draft, deleted_at FROM transactions WHERE id = ?")
            .bind(id)
            .fetch_optional(&mut *tx)
            .await
            .map_err(|e| e.to_string())?;
    let (draft, deleted) = stored.ok_or("Transaksi tidak ditemukan.")?;
    let raw: String = sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key = ?")
        .bind(format!("transaction:{id}"))
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;
    let mut data: Value = serde_json::from_str(&raw).map_err(|e| e.to_string())?;
    let active: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM payments WHERE transaction_id = ? AND cancelled_at IS NULL",
    )
    .bind(id)
    .fetch_one(&mut *tx)
    .await
    .map_err(|e| e.to_string())?;
    let json_active = data["payments"]
        .as_array()
        .is_some_and(|rows| rows.iter().any(|p| p["cancelled"].as_bool() != Some(true)));
    if !matches!(&action, Action::Restore) && (active > 0 || json_active) {
        return Err("Nota memiliki pembayaran aktif. Tidak dapat dipindahkan ke Tempat Sampah. Pengembalian uang nyata belum didukung.".into());
    }
    let now: String = sqlx::query_scalar("SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now')")
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;
    sqlx::query("INSERT INTO issued_invoice_numbers(invoice_number,transaction_id,issued_at) SELECT invoice_number,id,created_at FROM transactions WHERE id = ? AND is_draft=0 ON CONFLICT(invoice_number) DO NOTHING").bind(id).execute(&mut *tx).await.map_err(|e|e.to_string())?;
    let (kind, description) = match action {
        Action::Purge(confirmation) => {
            let count:i64=sqlx::query_scalar("SELECT COUNT(*) FROM payments WHERE transaction_id=?").bind(id).fetch_one(&mut *tx).await.map_err(|e|e.to_string())?;
            if draft==0||count>0||data["payments"].as_array().is_some_and(|ps|!ps.is_empty()){return Err("Hapus permanen hanya untuk draft tanpa riwayat pembayaran.".into())}
            if deleted.is_none() {
                return Err("Transaksi harus berada di Tempat Sampah.".into());
            }
            if confirmation != id {
                return Err("Nomor nota tidak cocok.".into());
            }
            sqlx::query("INSERT INTO app_settings(value_json,key,updated_at) VALUES (?,?,datetime('now')) ON CONFLICT(key) DO NOTHING")
                .bind(json!(now).to_string())
                .bind(format!("purged_draft:{id}"))
                .execute(&mut *tx)
                .await
                .map_err(|e| e.to_string())?;
            for query in [
                "DELETE FROM transaction_items WHERE transaction_id = ?",
                "DELETE FROM payments WHERE transaction_id = ?",
                "DELETE FROM transaction_history WHERE transaction_id = ?",
                "DELETE FROM transactions WHERE id = ?",
            ] {
                sqlx::query(query)
                    .bind(id)
                    .execute(&mut *tx)
                    .await
                    .map_err(|e| e.to_string())?;
            }
            sqlx::query("DELETE FROM app_settings WHERE key = ?")
                .bind(format!("transaction:{id}"))
                .execute(&mut *tx)
                .await
                .map_err(|e| e.to_string())?;
            // invoice_request tetap dicadangkan agar retry tidak membuat nota baru.
            return tx.commit().await.map_err(|e| e.to_string());
        }
        Action::Trash(reason) => {
            if deleted.is_some() {
                return Ok(());
            }
            let reason = reason
                .filter(|r| !r.trim().is_empty())
                .map(|r| r.trim().to_owned());
            if draft==0&&reason.is_none(){return Err("Alasan penghapusan nota final wajib diisi.".into())}
            if reason.as_ref().is_some_and(|r| r.len() > 2000) {
                return Err("Alasan maksimal 2000 karakter.".into());
            }
            sqlx::query("UPDATE transactions SET deleted_at = ?, deletion_reason = ? WHERE id = ?")
                .bind(&now)
                .bind(&reason)
                .bind(id)
                .execute(&mut *tx)
                .await
                .map_err(|e| e.to_string())?;
            data["deletedAt"] = json!(now);
            if let Some(reason) = &reason {
                data["deletionReason"] = json!(reason);
            }
            (
                "dihapus",
                format!(
                    "Transaksi dipindahkan ke Tempat Sampah.{}",
                    reason.map(|r| format!(" Alasan: {r}")).unwrap_or_default()
                ),
            )
        }
        Action::Restore => {
            if deleted.is_none() {
                return Ok(());
            }
            sqlx::query(
                "UPDATE transactions SET deleted_at = NULL, deletion_reason = NULL WHERE id = ?",
            )
            .bind(id)
            .execute(&mut *tx)
            .await
            .map_err(|e| e.to_string())?;
            if let Some(object) = data.as_object_mut() {
                object.remove("deletedAt");
                object.remove("deletionReason");
            }
            (
                "dipulihkan",
                "Transaksi dipulihkan dari Tempat Sampah.".to_owned(),
            )
        }
    };
    let event_id: String = sqlx::query_scalar("SELECT lower(hex(randomblob(16)))")
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;
    let event = json!({"id":event_id,"date":now,"type":kind,"description":description});
    if !data["history"].is_array() {
        data["history"] = json!([]);
    }
    data["history"]
        .as_array_mut()
        .ok_or("Riwayat transaksi tidak valid.")?
        .push(event);
    sqlx::query("INSERT INTO transaction_history(id,transaction_id,occurred_at,event_type,reason) VALUES (?,?,?,?,?)")
        .bind(&event_id).bind(id).bind(&now).bind(kind).bind(description).execute(&mut *tx).await.map_err(|e|e.to_string())?;
    sqlx::query("UPDATE app_settings SET value_json = ? WHERE key = ?")
        .bind(data.to_string())
        .bind(format!("transaction:{id}"))
        .execute(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;
    tx.commit().await.map_err(|e| e.to_string())
}
