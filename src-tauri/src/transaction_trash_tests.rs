use super::*;
use crate::tests::{migrate, sample_transaction, test_directory, test_pool};
use crate::transaction_trash::{apply, Action};

async fn final_note(pool: &SqlitePool, request: &str, payment: Option<i64>) -> (String, Value) {
    let mut data = sample_transaction(payment.unwrap_or(1000));
    data["id"] = serde_json::json!(request);
    data["draft"] = serde_json::json!(false);
    data["items"][0]["id"] = serde_json::json!(format!("item-{request}"));
    data["history"][0]["id"] = serde_json::json!(format!("event-{request}"));
    data["payments"][0]["id"] = serde_json::json!(format!("payment-{request}"));
    if payment.is_none() {
        data["payments"] = serde_json::json!([]);
    }
    let id = persist_transaction(pool, data.clone()).await.unwrap();
    (id, data)
}
async fn payload(pool: &SqlitePool, id: &str) -> Value {
    let raw: String = sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key=?")
        .bind(format!("transaction:{id}"))
        .fetch_one(pool)
        .await
        .unwrap();
    serde_json::from_str(&raw).unwrap()
}

#[test]
fn purge_failure_and_restore_conflict_roll_back_while_v4_trash_survives_backup() {
    tauri::async_runtime::block_on(async {
        let directory = test_directory("trash-v4-backup");
        let pool = test_pool(&directory.join("live.db")).await;
        migrate(&pool).await;
        let (id, _) = final_note(&pool, "REQUEST-V4", None).await;
        apply(&pool, &id, Action::Trash(Some("QA reason".into())))
            .await
            .unwrap();
        let deleted = payload(&pool, &id).await;
        let snapshot = directory.join("trash.sqlite");
        backup::create_snapshot(&pool, &snapshot).await.unwrap();
        backup::write_manifest_for(&snapshot, "manual").unwrap();
        sqlx::query("CREATE TRIGGER fail_purge BEFORE DELETE ON transactions BEGIN SELECT RAISE(ABORT,'QA purge failure'); END").execute(&pool).await.unwrap();
        assert!(apply(&pool, &id, Action::Purge(id.clone())).await.is_err());
        assert_eq!(payload(&pool, &id).await, deleted);
        let item_count: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM transaction_items WHERE transaction_id=?")
                .bind(&id)
                .fetch_one(&pool)
                .await
                .unwrap();
        assert_eq!(item_count, 1);
        sqlx::query("DROP TRIGGER fail_purge")
            .execute(&pool)
            .await
            .unwrap();
        assert!(apply(&pool, &id, Action::Purge(id.clone())).await.is_err());
        backup::restore_snapshot(&pool, &snapshot).await.unwrap();
        assert_eq!(payload(&pool, &id).await, deleted);
        let corrupt = test_pool(&directory.join("conflict.db")).await;
        migrate(&corrupt).await;
        sqlx::query("INSERT INTO issued_invoice_numbers(invoice_number,transaction_id,issued_at) VALUES (?,'other-id','2026-12-25')").bind(&id).execute(&corrupt).await.unwrap();
        let invalid = directory.join("conflict.sqlite");
        backup::create_snapshot(&corrupt, &invalid).await.unwrap();
        backup::write_manifest_for(&invalid, "manual").unwrap();
        assert!(backup::restore_snapshot(&pool, &invalid)
            .await
            .unwrap_err()
            .contains("bertentangan"));
        assert_eq!(payload(&pool, &id).await, deleted);
        corrupt.close().await;
        pool.close().await;
    });
}

#[test]
fn trash_restore_purge_preserve_snapshots_and_reserve_numbers() {
    tauri::async_runtime::block_on(async {
        let pool = test_pool(&test_directory("trash-cycle").join("test.db")).await;
        migrate(&pool).await;
        let (id, request) = final_note(&pool, "REQUEST-TRASH", None).await;
        let original = payload(&pool, &id).await;
        apply(&pool, &id, Action::Trash(Some("salah input".into())))
            .await
            .unwrap();
        apply(&pool, &id, Action::Trash(Some("QA alasan".into()))).await.unwrap();
        let deleted = payload(&pool, &id).await;
        assert!(deleted["deletedAt"].is_string());
        for key in [
            "items",
            "payments",
            "date",
            "status",
            "customerId",
            "discount",
        ] {
            assert_eq!(deleted[key], original[key]);
        }
        assert_eq!(
            deleted["history"].as_array().unwrap().len(),
            original["history"].as_array().unwrap().len() + 1
        );
        assert!(persist_transaction(&pool, original.clone()).await.is_err());
        assert!(persist_transaction(&pool, request.clone()).await.is_err());
        apply(&pool, &id, Action::Restore).await.unwrap();
        apply(&pool, &id, Action::Restore).await.unwrap();
        let restored = payload(&pool, &id).await;
        assert!(restored.get("deletedAt").is_none());
        assert_eq!(
            restored["history"].as_array().unwrap().len(),
            original["history"].as_array().unwrap().len() + 2
        );
        assert!(apply(&pool, &id, Action::Purge(id.clone())).await.is_err());
        apply(&pool, &id, Action::Trash(Some("QA alasan".into()))).await.unwrap();
        assert!(apply(&pool, &id, Action::Purge("wrong".into()))
            .await
            .is_err());
        assert!(apply(&pool, &id, Action::Purge(id.clone())).await.is_err());
        assert!(persist_transaction(&pool, request).await.is_err());
        assert!(persist_transaction(&pool, restored).await.is_err());
        let reserved: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM issued_invoice_numbers WHERE transaction_id=? AND purged_at IS NULL").bind(&id).fetch_one(&pool).await.unwrap();
        assert_eq!(reserved, 1);
        // Registry tetap mencegah reuse walau sequence QA diundur secara sengaja.
        sqlx::query("UPDATE app_settings SET value_json='1' WHERE key='invoice_sequence'")
            .execute(&pool)
            .await
            .unwrap();
        let (next, _) = final_note(&pool, "REQUEST-NEXT", None).await;
        assert_ne!(id, next);
        assert!(next.ends_with("00000002"));
        pool.close().await;
    });
}

#[test]
fn active_payment_blocks_trash_and_failure_rolls_back_all_metadata() {
    tauri::async_runtime::block_on(async {
        let pool = test_pool(&test_directory("trash-rollback").join("test.db")).await;
        migrate(&pool).await;
        let (id, _) = final_note(&pool, "REQUEST-PAID", Some(1000)).await;
        assert!(apply(&pool, &id, Action::Trash(Some("QA alasan".into())))
            .await
            .unwrap_err()
            .contains("pembayaran aktif"));
        let mut cancelled = payload(&pool, &id).await;
        cancelled=transaction_policy::payment_change(&cancelled,&serde_json::json!({"paymentId":"payment-REQUEST-PAID","reason":"Salah memasukkan nominal"}),true).unwrap();
        persist_transaction_intent(&pool,cancelled.clone(),true).await.unwrap();
        cancelled["status"] = serde_json::json!("Dibatalkan");
        cancelled["cancellationReason"]=serde_json::json!("QA alasan");
        persist_transaction(&pool, cancelled.clone()).await.unwrap();
        sqlx::query("CREATE TRIGGER fail_trash BEFORE UPDATE ON app_settings BEGIN SELECT RAISE(ABORT,'QA failure'); END").execute(&pool).await.unwrap();
        assert!(apply(&pool, &id, Action::Trash(Some("QA alasan".into()))).await.is_err());
        assert_eq!(payload(&pool, &id).await, cancelled);
        let value: Option<String> =
            sqlx::query_scalar("SELECT deleted_at FROM transactions WHERE id=?")
                .bind(&id)
                .fetch_one(&pool)
                .await
                .unwrap();
        assert!(value.is_none());
        sqlx::query("DROP TRIGGER fail_trash")
            .execute(&pool)
            .await
            .unwrap();
        apply(&pool, &id, Action::Trash(Some("QA alasan".into()))).await.unwrap();
        apply(&pool, &id, Action::Restore).await.unwrap();
        assert_eq!(payload(&pool, &id).await["status"], "Dibatalkan");
        pool.close().await;
    });
}

#[test]
fn backup_restore_keeps_high_water_registry_and_migrates_v3_without_touching_source() {
    tauri::async_runtime::block_on(async {
        let directory = test_directory("trash-restore-v3");
        let pool = test_pool(&directory.join("live.db")).await;
        migrate(&pool).await;
        let (first, _) = final_note(&pool, "REQUEST-FIRST", None).await;
        let old = directory.join("old.sqlite");
        backup::create_snapshot(&pool, &old).await.unwrap();
        // Produce a real v3 layout copy, as an old installation would have saved.
        let legacy = test_pool(&old).await;
        sqlx::raw_sql("DROP TRIGGER price_tiers_explicit_overlap_insert; DROP TRIGGER price_tiers_explicit_overlap_update; ALTER TABLE price_tiers DROP COLUMN maximum_quantity; ALTER TABLE price_tiers DROP COLUMN explicit_range; DROP TABLE issued_invoice_numbers; DROP INDEX transactions_deleted_at_idx; ALTER TABLE transactions DROP COLUMN deleted_at; ALTER TABLE transactions DROP COLUMN deletion_reason;").execute(&legacy).await.unwrap();
        legacy.close().await;
        backup::write_manifest_for(&old, "manual").unwrap();
        let path = backup::manifest_path(&old);
        let mut manifest: Value = serde_json::from_slice(&std::fs::read(&path).unwrap()).unwrap();
        manifest["schemaVersion"] = serde_json::json!(3);
        std::fs::write(&path, manifest.to_string()).unwrap();
        let checksum_before = std::fs::read(&old).unwrap();
        let (second, _) = final_note(&pool, "REQUEST-SECOND", None).await;
        apply(&pool, &second, Action::Trash(Some("QA alasan".into()))).await.unwrap();
        assert!(apply(&pool, &second, Action::Purge(second.clone())).await.is_err());
        backup::restore_snapshot(&pool, &old).await.unwrap();
        assert_eq!(std::fs::read(&old).unwrap(), checksum_before);
        assert_eq!(payload(&pool, &first).await["id"], first);
        let (third, _) = final_note(&pool, "REQUEST-THIRD", None).await;
        assert!(third.ends_with("00000003"));
        let reserved: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM issued_invoice_numbers")
            .fetch_one(&pool)
            .await
            .unwrap();
        assert_eq!(reserved, 3);
        pool.close().await;
    });
}
