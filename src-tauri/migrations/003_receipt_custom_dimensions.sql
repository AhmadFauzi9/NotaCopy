ALTER TABLE receipt_settings ADD COLUMN custom_width_mm INTEGER NOT NULL DEFAULT 210 CHECK (custom_width_mm BETWEEN 30 AND 500);
ALTER TABLE receipt_settings ADD COLUMN custom_height_mm INTEGER NOT NULL DEFAULT 330 CHECK (custom_height_mm BETWEEN 50 AND 2000);
