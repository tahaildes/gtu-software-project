-- ============================================
-- VIEW'LAR
-- ============================================

CREATE
OR REPLACE VIEW v_active_products AS
SELECT p.*,
       u.first_name || ' ' || u.last_name AS                                              seller_name,
       u.donation_points                  AS                                              seller_donation_points,
       u.profile_photo_url                AS                                              seller_photo,
       c.name                             AS                                              category_name,
       sc.name                            AS                                              subcategory_name,
       (SELECT image_url FROM t_product_images WHERE product_id = p.id AND is_main = TRUE LIMIT 1) AS main_image_url
FROM t_products p
    JOIN t_users u
ON p.user_id = u.id
    JOIN t_categories c ON p.category_id = c.id
    LEFT JOIN t_subcategories sc ON p.subcategory_id = sc.id
WHERE p.status = 'ACTIVE' AND p.is_sold = FALSE;

CREATE
OR REPLACE VIEW v_donation_leaderboard AS
SELECT u.id,
       u.first_name || ' ' || u.last_name AS full_name,
       u.donation_points,
       u.profile_photo_url,
       COUNT(DISTINCT p.id)                  FILTER (WHERE p.is_free = TRUE AND p.is_sold = TRUE) AS free_products_given, ROW_NUMBER() OVER (ORDER BY u.donation_points DESC, u.created_at ASC) AS rank
FROM t_users u
         LEFT JOIN t_products p ON p.user_id = u.id
WHERE u.is_active = TRUE
GROUP BY u.id, u.first_name, u.last_name, u.donation_points, u.profile_photo_url, u.created_at;

CREATE
OR REPLACE VIEW v_active_auctions AS
SELECT a.*,
       p.title       AS                                                                   product_title,
       p.description AS                                                                   product_description,
       (SELECT image_url FROM t_product_images WHERE product_id = p.id AND is_main = TRUE LIMIT 1) AS main_image_url,
    u.first_name || ' ' || u.last_name AS seller_name,
    EXTRACT(EPOCH FROM (a.end_time - CURRENT_TIMESTAMP)) AS seconds_remaining
FROM t_auctions a
    JOIN t_products p
ON a.product_id = p.id
    JOIN t_users u ON p.user_id = u.id
WHERE a.status = 'ACTIVE' AND a.end_time > CURRENT_TIMESTAMP
ORDER BY a.end_time ASC;