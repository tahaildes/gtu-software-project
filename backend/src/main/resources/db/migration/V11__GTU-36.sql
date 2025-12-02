DROP VIEW IF EXISTS v_active_auctions;

ALTER TABLE t_auctions
DROP CONSTRAINT IF EXISTS chk_extension_count;

ALTER TABLE t_auctions
DROP COLUMN IF EXISTS extension_count;

CREATE OR REPLACE VIEW v_active_auctions AS
SELECT
    a.id,
    a.product_id,
    a.starting_price,
    a.current_price,
    a.minimum_bid_increment,
    a.start_time,
    a.end_time,
    a.status,
    a.winner_user_id,
    a.total_bid_count,
    a.created_at,
    a.updated_at,
    p.title AS product_title,
    p.description AS product_description,
    (
        SELECT image_url
        FROM t_product_images
        WHERE product_id = p.id AND is_main = TRUE
        LIMIT 1
    ) AS main_image_url,
    u.first_name || ' ' || u.last_name AS seller_name,
    EXTRACT(EPOCH FROM (a.end_time - CURRENT_TIMESTAMP)) AS seconds_remaining
FROM t_auctions a
    JOIN t_products p ON a.product_id = p.id
    JOIN t_users u ON p.user_id = u.id
WHERE a.status = 'ACTIVE'
  AND a.end_time > CURRENT_TIMESTAMP
ORDER BY a.end_time ASC;