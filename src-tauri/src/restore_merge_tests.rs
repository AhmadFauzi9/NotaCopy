use crate::backup;
use sqlx::{sqlite::SqliteConnectOptions, SqlitePool};

async fn note(pool: &SqlitePool, id: &str, draft: bool, amount: i64) {
    sqlx::query("INSERT INTO transactions(id,invoice_number,order_status,is_draft,subtotal,total,created_at,updated_at) VALUES (?,?,'Menunggu',?,?,?,'now','now')")
        .bind(id).bind(id).bind(draft).bind(amount).bind(amount).execute(pool).await.unwrap();
    sqlx::query("INSERT INTO transaction_items(id,transaction_id,service_code_snapshot,service_name_snapshot,category_snapshot,unit_snapshot,quantity,automatic_one_side_price_snapshot,actual_one_side_price_snapshot,pricing_rule_snapshot_json,subtotal,total,position) VALUES (?,?,'QA','Uji','Fotokopi','lembar',1,?,?, '{}',?,?,0)")
        .bind(format!("item-{id}")).bind(id).bind(amount).bind(amount).bind(amount).bind(amount).execute(pool).await.unwrap();
    sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES (?,?,'now')")
        .bind(format!("transaction:{id}"))
        .bind(serde_json::json!({"id":id,"amount":amount,"draft":draft}).to_string())
        .execute(pool)
        .await
        .unwrap();
}

#[test]
fn restore_preserves_current_aggregates_adds_missing_and_is_repeatable() {
    tauri::async_runtime::block_on(async {
        let directory = crate::tests::test_directory("merge-current");
        let live = SqlitePool::connect_with(
            SqliteConnectOptions::new()
                .filename(directory.join("live.sqlite"))
                .create_if_missing(true),
        )
        .await
        .unwrap();
        let source = SqlitePool::connect_with(
            SqliteConnectOptions::new()
                .filename(directory.join("source.sqlite"))
                .create_if_missing(true),
        )
        .await
        .unwrap();
        crate::tests::migrate(&live).await;
        crate::tests::migrate(&source).await;
        note(&source, "same", false, 1000).await;
        note(&source, "only-backup", false, 500).await;
        note(&live, "same", false, 1500).await;
        note(&live, "new-final", false, 700).await;
        note(&live, "new-draft", true, 300).await;
        for (pool, amount) in [(&source, 1000), (&live, 1500)] {
            sqlx::query("INSERT INTO payments(id,transaction_id,amount,method,paid_at) VALUES ('payment','same',?,'Tunai','now')").bind(amount).execute(pool).await.unwrap();
            sqlx::query("INSERT INTO transaction_history(id,transaction_id,occurred_at,event_type,reason) VALUES ('history','same','now','diubah',?)").bind(amount.to_string()).execute(pool).await.unwrap();
        }
        for (pool, catalog) in [
            (
                &live,
                serde_json::json!({"services":[{"id":"shared","price":350},{"id":"new"}],"paperSizes":[{"id":"a4","default":true}]}),
            ),
            (
                &source,
                serde_json::json!({"services":[{"id":"shared","price":300},{"id":"old"}],"paperSizes":[{"id":"f4","default":true}]}),
            ),
        ] {
            sqlx::query(
                "INSERT INTO app_settings(key,value_json,updated_at) VALUES ('catalog',?,'now')",
            )
            .bind(catalog.to_string())
            .execute(pool)
            .await
            .unwrap();
        }
        let path = directory.join("backup.sqlite");
        backup::create_snapshot(&source, &path).await.unwrap();
        backup::write_manifest_for(&path, "manual").unwrap();
        for _ in 0..2 {
            backup::restore_snapshot(&live, &path).await.unwrap();
            let count: i64 = sqlx::query_scalar("SELECT count(*) FROM transactions")
                .fetch_one(&live)
                .await
                .unwrap();
            assert_eq!(count, 4);
            let total: i64 = sqlx::query_scalar("SELECT total FROM transactions WHERE id='same'")
                .fetch_one(&live)
                .await
                .unwrap();
            assert_eq!(total, 1500);
            let paid: i64 =
                sqlx::query_scalar("SELECT sum(amount) FROM payments WHERE transaction_id='same'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(paid, 1500);
            let item: i64 = sqlx::query_scalar(
                "SELECT total FROM transaction_items WHERE transaction_id='same'",
            )
            .fetch_one(&live)
            .await
            .unwrap();
            assert_eq!(item, 1500);
            let reason: String =
                sqlx::query_scalar("SELECT reason FROM transaction_history WHERE id='history'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(reason, "1500");
            let json: String = sqlx::query_scalar(
                "SELECT value_json FROM app_settings WHERE key='transaction:same'",
            )
            .fetch_one(&live)
            .await
            .unwrap();
            assert_eq!(
                serde_json::from_str::<serde_json::Value>(&json).unwrap()["amount"],
                1500
            );
            let catalog: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='catalog'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            let catalog: serde_json::Value = serde_json::from_str(&catalog).unwrap();
            assert_eq!(catalog["services"].as_array().unwrap().len(), 3);
            assert_eq!(catalog["services"][0]["price"], 350);
            assert_eq!(catalog["paperSizes"][1]["default"], false);
        }
        // A unique invoice number collision must fail without losing any live data.
        sqlx::query("INSERT INTO transactions(id,invoice_number,order_status,subtotal,total,created_at,updated_at) VALUES ('conflict','new-final','Menunggu',1,1,'now','now')").execute(&source).await.unwrap();
        let collision = directory.join("conflict.sqlite");
        backup::create_snapshot(&source, &collision).await.unwrap();
        backup::write_manifest_for(&collision, "manual").unwrap();
        assert!(backup::restore_snapshot(&live, &collision).await.is_err());
        let count: i64 = sqlx::query_scalar("SELECT count(*) FROM transactions")
            .fetch_one(&live)
            .await
            .unwrap();
        assert_eq!(count, 4);
        live.close().await;
        source.close().await;
        let reopened = SqlitePool::connect_with(
            SqliteConnectOptions::new().filename(directory.join("live.sqlite")),
        )
        .await
        .unwrap();
        assert_eq!(
            sqlx::query_scalar::<_, i64>("SELECT count(*) FROM transactions")
                .fetch_one(&reopened)
                .await
                .unwrap(),
            4
        );
        reopened.close().await;
        let _ = std::fs::remove_dir_all(directory);
    });
}
