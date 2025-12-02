-- 1) Drop dependent view
DROP VIEW IF EXISTS v_active_products;

-- 2) Drop unused product columns
ALTER TABLE t_products
DROP COLUMN IF EXISTS author,
    DROP COLUMN IF EXISTS isbn,
    DROP COLUMN IF EXISTS publication_year,
    DROP COLUMN IF EXISTS department,
    DROP COLUMN IF EXISTS course_code,
    DROP COLUMN IF EXISTS semester,
    DROP COLUMN IF EXISTS brand,
    DROP COLUMN IF EXISTS model,
    DROP COLUMN IF EXISTS model_year,
    DROP COLUMN IF EXISTS has_warranty,
    DROP COLUMN IF EXISTS warranty_months,
    DROP COLUMN IF EXISTS color,
    DROP COLUMN IF EXISTS material,
    DROP COLUMN IF EXISTS dimensions,
    DROP COLUMN IF EXISTS size_category;

-- 3) Recreate view without removed columns
CREATE OR REPLACE VIEW v_active_products AS
SELECT p.*,
       u.first_name || ' ' || u.last_name AS seller_name,
       u.donation_points AS seller_donation_points,
       u.profile_photo_url AS seller_photo,
       c.name AS category_name,
       sc.name AS subcategory_name,
       (SELECT image_url
        FROM t_product_images
        WHERE product_id = p.id AND is_main = TRUE
           LIMIT 1) AS main_image_url
FROM t_products p
    JOIN t_users u ON p.user_id = u.id
    JOIN t_categories c ON p.category_id = c.id
    LEFT JOIN t_subcategories sc ON p.subcategory_id = sc.id
WHERE p.status = 'ACTIVE'
  AND p.is_sold = FALSE;