CREATE OR REPLACE VIEW public.v_products AS
SELECT t_products.id,
       t_products.user_id,
       t_products.category_id,
       t_products.subcategory_id,
       t_products.title,
       t_products.description,
       t_products.price,
       t_products.is_free,
       t_products.is_negotiable,
       t_products.condition_status,
       t_products.status,
       t_products.view_count,
       t_products.favorite_count,
       t_products.meeting_location,
       t_products.delivery_method,
       t_products.is_sold,
       t_products.sold_at,
       t_products.buyer_id,
       t_products.created_at,
       t_products.updated_at,
       seller.first_name    AS seller_first_name,
       seller.last_name     AS seller_last_name,
       buyer.first_name     AS buyer_first_name,
       buyer.last_name      AS buyer_last_name,
       t_categories.name    AS category_name,
       t_subcategories.name AS subcategory_name
FROM t_products t_products
         JOIN t_users seller
              ON seller.id = t_products.user_id
         LEFT JOIN t_users buyer
                   ON buyer.id = t_products.buyer_id
         LEFT JOIN t_categories t_categories
                   ON t_categories.id = t_products.category_id
         LEFT JOIN t_subcategories t_subcategories
                   ON t_subcategories.id = t_products.subcategory_id;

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
