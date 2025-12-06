ALTER TABLE t_products
DROP CONSTRAINT IF EXISTS chk_price_or_free;

ALTER TABLE t_products
    ADD CONSTRAINT chk_price_or_free
        CHECK (
            (
                (is_free = true)
                    AND (price = (0)::numeric)
                )
                OR
            (
                (is_free = false)
                    AND (price > (0)::numeric)
                )
            );
