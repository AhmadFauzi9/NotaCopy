ALTER TABLE transactions ADD COLUMN deleted_at TEXT;
ALTER TABLE transactions ADD COLUMN deletion_reason TEXT;
CREATE INDEX transactions_deleted_at_idx ON transactions(deleted_at);
CREATE TABLE issued_invoice_numbers (
    invoice_number TEXT PRIMARY KEY,
    transaction_id TEXT NOT NULL UNIQUE,
    issued_at TEXT NOT NULL,
    purged_at TEXT
);
INSERT INTO issued_invoice_numbers(invoice_number, transaction_id, issued_at)
SELECT invoice_number, id, created_at FROM transactions WHERE is_draft = 0;
