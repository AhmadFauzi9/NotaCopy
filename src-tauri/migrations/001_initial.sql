CREATE TABLE IF NOT EXISTS paper_sizes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  width_mm INTEGER,
  height_mm INTEGER,
  is_custom INTEGER NOT NULL DEFAULT 0 CHECK (is_custom IN (0, 1)),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  CHECK ((width_mm IS NULL AND height_mm IS NULL) OR (width_mm > 0 AND height_mm > 0))
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('copy', 'print', 'unit')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
  volume_pricing_enabled INTEGER NOT NULL DEFAULT 0 CHECK (volume_pricing_enabled IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS service_prices (
  id TEXT PRIMARY KEY,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  paper_size_id TEXT REFERENCES paper_sizes(id) ON DELETE RESTRICT,
  one_side_price INTEGER NOT NULL CHECK (one_side_price >= 0),
  two_side_price INTEGER CHECK (two_side_price IS NULL OR two_side_price >= 0),
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS service_prices_service_paper_unique
  ON service_prices(service_id, ifnull(paper_size_id, ''));

CREATE TABLE IF NOT EXISTS price_tiers (
  id TEXT PRIMARY KEY,
  service_price_id TEXT NOT NULL REFERENCES service_prices(id) ON DELETE RESTRICT,
  minimum_quantity INTEGER NOT NULL CHECK (minimum_quantity >= 1),
  one_side_price INTEGER NOT NULL CHECK (one_side_price >= 0),
  two_side_price INTEGER CHECK (two_side_price IS NULL OR two_side_price >= 0),
  UNIQUE(service_price_id, minimum_quantity)
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('Pelanggan', 'Sekolah', 'Kantor', 'Instansi')),
  phone TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS business_profile (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS receipt_settings (
  id TEXT PRIMARY KEY,
  paper_format TEXT NOT NULL,
  margin_json TEXT NOT NULL,
  header TEXT NOT NULL DEFAULT '',
  footer TEXT NOT NULL DEFAULT '',
  show_customer INTEGER NOT NULL DEFAULT 1 CHECK (show_customer IN (0, 1)),
  show_note INTEGER NOT NULL DEFAULT 1 CHECK (show_note IN (0, 1)),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  invoice_number TEXT NOT NULL UNIQUE,
  customer_id TEXT REFERENCES customers(id) ON DELETE RESTRICT,
  customer_name_snapshot TEXT,
  order_status TEXT NOT NULL CHECK (order_status IN ('Menunggu', 'Dalam proses', 'Selesai', 'Sudah diambil', 'Dibatalkan')),
  is_draft INTEGER NOT NULL DEFAULT 0 CHECK (is_draft IN (0, 1)),
  is_pinned INTEGER NOT NULL DEFAULT 0 CHECK (is_pinned IN (0, 1)),
  note TEXT,
  due_at TEXT,
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  discount_kind TEXT CHECK (discount_kind IS NULL OR discount_kind IN ('amount', 'percent')),
  discount_value INTEGER CHECK (discount_value IS NULL OR discount_value >= 0),
  total INTEGER NOT NULL CHECK (total >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  cancelled_at TEXT,
  CHECK (total <= subtotal),
  CHECK (is_draft = 0 OR total >= 0)
);

CREATE TABLE IF NOT EXISTS transaction_items (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL REFERENCES transactions(id) ON DELETE RESTRICT,
  service_id TEXT REFERENCES services(id) ON DELETE SET NULL,
  service_code_snapshot TEXT NOT NULL,
  service_name_snapshot TEXT NOT NULL,
  category_snapshot TEXT NOT NULL,
  unit_snapshot TEXT NOT NULL,
  paper_size_id TEXT REFERENCES paper_sizes(id) ON DELETE SET NULL,
  paper_size_snapshot TEXT,
  quantity INTEGER NOT NULL CHECK (quantity >= 1),
  pages INTEGER CHECK (pages IS NULL OR pages >= 1),
  copies INTEGER CHECK (copies IS NULL OR copies >= 1),
  one_side_sheets INTEGER NOT NULL DEFAULT 0 CHECK (one_side_sheets >= 0),
  two_side_sheets INTEGER NOT NULL DEFAULT 0 CHECK (two_side_sheets >= 0),
  selected_tier_minimum INTEGER CHECK (selected_tier_minimum IS NULL OR selected_tier_minimum >= 1),
  automatic_one_side_price_snapshot INTEGER NOT NULL CHECK (automatic_one_side_price_snapshot >= 0),
  automatic_two_side_price_snapshot INTEGER CHECK (automatic_two_side_price_snapshot IS NULL OR automatic_two_side_price_snapshot >= 0),
  actual_one_side_price_snapshot INTEGER NOT NULL CHECK (actual_one_side_price_snapshot >= 0),
  actual_two_side_price_snapshot INTEGER CHECK (actual_two_side_price_snapshot IS NULL OR actual_two_side_price_snapshot >= 0),
  one_side_override_snapshot INTEGER CHECK (one_side_override_snapshot IS NULL OR one_side_override_snapshot >= 0),
  two_side_override_snapshot INTEGER CHECK (two_side_override_snapshot IS NULL OR two_side_override_snapshot >= 0),
  pricing_rule_snapshot_json TEXT NOT NULL,
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  discount_kind TEXT CHECK (discount_kind IS NULL OR discount_kind IN ('amount', 'percent')),
  discount_value INTEGER CHECK (discount_value IS NULL OR discount_value >= 0),
  total INTEGER NOT NULL CHECK (total >= 0),
  position INTEGER NOT NULL CHECK (position >= 0),
  UNIQUE(transaction_id, position),
  CHECK (total <= subtotal)
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL REFERENCES transactions(id) ON DELETE RESTRICT,
  amount INTEGER NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL CHECK (method IN ('Tunai', 'Transfer')),
  paid_at TEXT NOT NULL,
  cancelled_at TEXT,
  cancellation_reason TEXT
);

CREATE TABLE IF NOT EXISTS transaction_history (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL REFERENCES transactions(id) ON DELETE RESTRICT,
  occurred_at TEXT NOT NULL,
  event_type TEXT NOT NULL,
  reason TEXT,
  before_json TEXT,
  after_json TEXT
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS transactions_created_at_idx ON transactions(created_at);
CREATE INDEX IF NOT EXISTS transactions_status_due_idx ON transactions(order_status, due_at);
CREATE INDEX IF NOT EXISTS transactions_customer_created_idx ON transactions(customer_id, created_at);
CREATE INDEX IF NOT EXISTS payments_transaction_date_idx ON payments(transaction_id, paid_at);
CREATE INDEX IF NOT EXISTS transaction_items_parent_position_idx ON transaction_items(transaction_id, position);
CREATE INDEX IF NOT EXISTS services_name_idx ON services(name);
CREATE INDEX IF NOT EXISTS customers_name_idx ON customers(name);
