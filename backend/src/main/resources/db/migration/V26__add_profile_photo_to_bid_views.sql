-- Add user profile photo URL to bid views for bid history display
-- Regular auctions use v_auction_bid view
-- Donation auctions fetch profile_photo_url directly from t_users via JOIN

DROP VIEW IF EXISTS public.v_auction_bid;

CREATE VIEW public.v_auction_bid AS
SELECT tab.id         AS bid_id,
       tab.bid_amount,
       tab.is_winning,
       tab.created_at AS bid_created_at,

       ta.id          AS auction_id,
       ta.product_id,
       ta.starting_price,
       ta.current_price,
       ta.end_time,
       ta.status      AS auction_status,

       tp.title       AS product_title,
       (SELECT image_url FROM public.t_product_images WHERE product_id = tp.id AND is_main = TRUE LIMIT 1) AS product_image_url,

       tu.id                  AS user_id,
       tu.email               AS user_email,
       tu.first_name          AS user_first_name,
       tu.last_name           AS user_last_name,
       tu.department          AS user_department,
       tu.profile_photo_url   AS user_profile_photo_url
FROM public.t_auction_bids tab
         INNER JOIN
     public.t_auctions ta ON tab.auction_id = ta.id
         INNER JOIN
     public.t_products tp ON ta.product_id = tp.id
         INNER JOIN
     public.t_users tu ON tab.user_id = tu.id;
