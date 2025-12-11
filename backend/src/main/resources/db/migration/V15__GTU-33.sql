CREATE OR REPLACE VIEW public.v_favorites AS
SELECT
    -- Favori (t_favorites) bilgileri
    f.id         AS favorite_id,
    f.created_at AS favorite_created_at,

    -- Favoriyi EKLEYEN kullanıcı (t_users) bilgileri
    f.user_id                AS favorite_user_id,
    fav_users.first_name     AS favorite_user_first_name,
    fav_users.last_name      AS favorite_user_last_name,
    fav_users.email          AS favorite_user_email,
    fav_users.department     AS favorite_user_department,
    fav_users.class_level    AS favorite_user_class_level,
    fav_users.profile_photo_url AS favorite_user_profile_photo_url,

    -- Ürün (t_products) bilgileri
    p.id              AS product_id,
    p.title           AS product_title,
    p.description     AS product_description,
    p.price,
    p.is_free,
    p.is_negotiable,
    p.condition_status AS product_condition,
    p.status           AS product_status,
    p.view_count,
    p.favorite_count,
    p.meeting_location,
    p.delivery_method,
    p.is_sold,
    p.sold_at,
    p.created_at      AS product_created_at,
    p.updated_at      AS product_updated_at,

    -- Ürünün SAHİBİ (satıcı kullanıcı) bilgileri
    p.user_id                AS seller_user_id,
    seller_users.first_name  AS seller_first_name,
    seller_users.last_name   AS seller_last_name,
    seller_users.email       AS seller_email,
    seller_users.department  AS seller_department,
    seller_users.class_level AS seller_class_level,
    seller_users.profile_photo_url AS seller_profile_photo_url

FROM
    public.t_favorites AS f
        INNER JOIN public.t_products AS p
                   ON f.product_id = p.id
        INNER JOIN public.t_users AS fav_users
                   ON f.user_id = fav_users.id           -- favoriyi ekleyen
        INNER JOIN public.t_users AS seller_users
                   ON p.user_id = seller_users.id;       -- ürünü ilan eden
