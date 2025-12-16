ALTER TABLE t_product_images
    DROP CONSTRAINT IF EXISTS uq_main_image;

CREATE UNIQUE INDEX IF NOT EXISTS uq_product_main_image
    ON t_product_images (product_id)
    WHERE is_main = true;

CREATE UNIQUE INDEX IF NOT EXISTS uq_product_image_order
    ON t_product_images (product_id, order_index);
