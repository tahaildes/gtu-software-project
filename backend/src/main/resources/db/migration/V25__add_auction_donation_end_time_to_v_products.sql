-- Add auction_end_time and donation_end_time to v_products view
DROP VIEW IF EXISTS public.v_products;

CREATE VIEW public.v_products AS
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
       seller.first_name        AS seller_first_name,
       seller.last_name         AS seller_last_name,
       seller.profile_photo_url AS seller_profile_photo_url,
       buyer.first_name         AS buyer_first_name,
       buyer.last_name          AS buyer_last_name,
       t_categories.name        AS category_name,
       t_subcategories.name     AS subcategory_name,
       (SELECT image_url FROM public.t_product_images WHERE product_id = t_products.id AND is_main = TRUE LIMIT 1) AS main_image_url,
       auctions.end_time        AS auction_end_time,
       donation_auctions.end_time AS donation_end_time
FROM t_products t_products
         JOIN t_users seller
              ON seller.id = t_products.user_id
         LEFT JOIN t_users buyer
                   ON buyer.id = t_products.buyer_id
         LEFT JOIN t_categories t_categories
                   ON t_categories.id = t_products.category_id
         LEFT JOIN t_subcategories t_subcategories
                   ON t_subcategories.id = t_products.subcategory_id
         LEFT JOIN t_auctions auctions
                   ON auctions.product_id = t_products.id
         LEFT JOIN t_donation_auctions donation_auctions
                   ON donation_auctions.product_id = t_products.id;
