-- NULL maximum and explicit_range=0 preserve the legacy derived upper bounds.
ALTER TABLE price_tiers ADD COLUMN maximum_quantity INTEGER CHECK (maximum_quantity IS NULL OR (typeof(maximum_quantity) = 'integer' AND maximum_quantity >= minimum_quantity));
ALTER TABLE price_tiers ADD COLUMN explicit_range INTEGER NOT NULL DEFAULT 0 CHECK (explicit_range IN (0, 1));

CREATE TRIGGER price_tiers_explicit_overlap_insert BEFORE INSERT ON price_tiers
WHEN NEW.explicit_range = 1 AND EXISTS (
 SELECT 1 FROM price_tiers t WHERE t.service_price_id = NEW.service_price_id AND t.explicit_range = 1
 AND (NEW.maximum_quantity IS NULL OR t.minimum_quantity <= NEW.maximum_quantity)
 AND (t.maximum_quantity IS NULL OR NEW.minimum_quantity <= t.maximum_quantity)
)
BEGIN SELECT RAISE(ABORT, 'Rentang harga tidak boleh bertumpuk'); END;

CREATE TRIGGER price_tiers_explicit_overlap_update BEFORE UPDATE ON price_tiers
WHEN NEW.explicit_range = 1 AND EXISTS (
 SELECT 1 FROM price_tiers t WHERE t.id != NEW.id AND t.service_price_id = NEW.service_price_id AND t.explicit_range = 1
 AND (NEW.maximum_quantity IS NULL OR t.minimum_quantity <= NEW.maximum_quantity)
 AND (t.maximum_quantity IS NULL OR NEW.minimum_quantity <= t.maximum_quantity)
)
BEGIN SELECT RAISE(ABORT, 'Rentang harga tidak boleh bertumpuk'); END;
