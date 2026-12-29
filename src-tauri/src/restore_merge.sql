-- Executed inside BEGIN IMMEDIATE. Existing invoices are whole aggregates:
-- never import old items/payments/history into an existing invoice.
DROP TABLE IF EXISTS temp.restore_new_transactions;
DROP TABLE IF EXISTS temp.restore_new_services;
DROP TABLE IF EXISTS temp.restore_new_papers;
CREATE TEMP TABLE restore_new_papers AS
 SELECT id FROM restore_db.paper_sizes b WHERE NOT EXISTS (SELECT 1 FROM main.paper_sizes a WHERE a.id=b.id);
CREATE TEMP TABLE restore_new_transactions AS
 SELECT id FROM restore_db.transactions b WHERE NOT EXISTS (SELECT 1 FROM main.transactions a WHERE a.id=b.id)
 AND NOT EXISTS (SELECT 1 FROM main.app_settings s WHERE s.key='purged_draft:'||b.id)
 AND NOT EXISTS (SELECT 1 FROM restore_db.app_settings s WHERE s.key='purged_draft:'||b.id);
CREATE TEMP TABLE restore_new_services AS
 SELECT id FROM restore_db.services b WHERE NOT EXISTS (SELECT 1 FROM main.services a WHERE a.id=b.id);

INSERT INTO main.paper_sizes SELECT b.* FROM restore_db.paper_sizes b WHERE NOT EXISTS (SELECT 1 FROM main.paper_sizes a WHERE a.id=b.id);
UPDATE main.paper_sizes SET is_default=0 WHERE id IN (SELECT id FROM temp.restore_new_papers)
 AND EXISTS (SELECT 1 FROM main.paper_sizes WHERE is_default=1 AND id NOT IN (SELECT id FROM temp.restore_new_papers));
INSERT INTO main.services SELECT b.* FROM restore_db.services b WHERE b.id IN (SELECT id FROM temp.restore_new_services);
INSERT INTO main.service_prices SELECT b.* FROM restore_db.service_prices b WHERE b.service_id IN (SELECT id FROM temp.restore_new_services);
INSERT INTO main.price_tiers SELECT b.* FROM restore_db.price_tiers b WHERE b.service_price_id IN (SELECT id FROM restore_db.service_prices WHERE service_id IN (SELECT id FROM temp.restore_new_services));
INSERT INTO main.customers SELECT b.* FROM restore_db.customers b WHERE NOT EXISTS (SELECT 1 FROM main.customers a WHERE a.id=b.id);
INSERT INTO main.business_profile SELECT b.* FROM restore_db.business_profile b WHERE NOT EXISTS (SELECT 1 FROM main.business_profile a WHERE a.id=b.id);
INSERT INTO main.receipt_settings SELECT b.* FROM restore_db.receipt_settings b WHERE NOT EXISTS (SELECT 1 FROM main.receipt_settings a WHERE a.id=b.id);
INSERT INTO main.transactions SELECT b.* FROM restore_db.transactions b WHERE b.id IN (SELECT id FROM temp.restore_new_transactions);
INSERT INTO main.transaction_items SELECT b.* FROM restore_db.transaction_items b WHERE b.transaction_id IN (SELECT id FROM temp.restore_new_transactions);
INSERT INTO main.payments SELECT b.* FROM restore_db.payments b WHERE b.transaction_id IN (SELECT id FROM temp.restore_new_transactions);
INSERT INTO main.transaction_history SELECT b.* FROM restore_db.transaction_history b WHERE b.transaction_id IN (SELECT id FROM temp.restore_new_transactions);
INSERT INTO main.app_settings SELECT b.* FROM restore_db.app_settings b
 WHERE NOT EXISTS (SELECT 1 FROM main.app_settings a WHERE a.key=b.key)
 AND (b.key NOT LIKE 'purged_draft:%' OR NOT EXISTS (SELECT 1 FROM main.transactions a WHERE a.id=substr(b.key,14)))
 AND (b.key NOT LIKE 'transaction:%' OR substr(b.key,13) IN (SELECT id FROM temp.restore_new_transactions));
INSERT INTO main.issued_invoice_numbers SELECT b.* FROM restore_db.issued_invoice_numbers b
 WHERE NOT EXISTS (SELECT 1 FROM main.issued_invoice_numbers a WHERE a.invoice_number=b.invoice_number);
DROP TABLE temp.restore_new_transactions;
DROP TABLE temp.restore_new_services;
DROP TABLE temp.restore_new_papers;
