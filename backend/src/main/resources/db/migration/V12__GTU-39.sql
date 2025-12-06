CREATE OR REPLACE VIEW public.v_auctions AS
SELECT
    -- Açık Artırma (t_auctions) Bilgileri
    public.t_auctions.id AS auction_id,
    public.t_auctions.starting_price,
    public.t_auctions.current_price,
    public.t_auctions.minimum_bid_increment,
    public.t_auctions.start_time,
    public.t_auctions.end_time,
    public.t_auctions.status AS auction_status,
    public.t_auctions.total_bid_count,
    public.t_auctions.created_at AS auction_created_at,
    public.t_auctions.updated_at AS auction_updated_at,

    -- Ürün (t_products) Bilgileri
    public.t_products.id AS product_id,
    public.t_products.title AS product_title,
    public.t_products.description AS product_description,
    public.t_products.condition_status AS product_condition,
    public.t_products.view_count,
    public.t_products.favorite_count,

    -- Satıcı (t_users) Bilgileri (t_products'tan user_id ile çekildi)
    public.t_products.user_id AS seller_user_id,
    seller_users.first_name AS seller_first_name,
    seller_users.last_name AS seller_last_name,
    seller_users.email AS seller_email,
    seller_users.department AS seller_department,

    -- Kazanan (t_users) Bilgileri (t_auctions'tan winner_user_id ile çekildi)
    public.t_auctions.winner_user_id,
    winner_users.first_name AS winner_first_name,
    winner_users.last_name AS winner_last_name,
    winner_users.email AS winner_email,
    winner_users.department AS winner_department
FROM
    public.t_auctions
-- Ürün bilgileri için public.t_products tablosuyla birleştirme
        INNER JOIN
    public.t_products ON public.t_auctions.product_id = public.t_products.id
-- Satıcı bilgileri için public.t_users tablosuyla birleştirme (İkinci kez kullanıldığı için bu tabloda takma ad ZORUNLUDUR)
        INNER JOIN
    public.t_users AS seller_users ON public.t_products.user_id = seller_users.id
-- Kazanan bilgileri için public.t_users tablosuyla birleştirme (Opsiyonel ve üçüncü kez kullanıldığı için takma ad ZORUNLUDUR)
        LEFT JOIN
    public.t_users AS winner_users ON public.t_auctions.winner_user_id = winner_users.id;