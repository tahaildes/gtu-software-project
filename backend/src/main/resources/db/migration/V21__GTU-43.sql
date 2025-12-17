CREATE OR REPLACE VIEW public.v_reports AS
SELECT
    -- Report (t_reports) bilgileri
    r.id            AS report_id,
    r.reason        AS report_reason,
    r.description   AS report_description,
    r.is_active     AS report_is_active,
    r.admin_notes   AS report_admin_notes,
    r.reviewed_at   AS report_reviewed_at,
    r.created_at    AS report_created_at,

    -- Reporter (raporu oluşturan kullanıcı)
    r.reporter_user_id              AS reporter_user_id,
    reporter.first_name             AS reporter_first_name,
    reporter.last_name              AS reporter_last_name,
    reporter.email                  AS reporter_email,
    reporter.department             AS reporter_department,
    reporter.class_level            AS reporter_class_level,
    reporter.profile_photo_url      AS reporter_profile_photo_url,

    -- Reported Product (varsa)
    r.reported_product_id           AS reported_product_id,
    p.title                         AS reported_product_title,
    p.description                   AS reported_product_description,
    p.price                         AS reported_product_price,
    p.is_free                       AS reported_product_is_free,
    p.is_negotiable                 AS reported_product_is_negotiable,
    p.condition_status              AS reported_product_condition,
    p.status                        AS reported_product_status,
    p.view_count                    AS reported_product_view_count,
    p.favorite_count                AS reported_product_favorite_count,
    p.meeting_location              AS reported_product_meeting_location,
    p.delivery_method               AS reported_product_delivery_method,
    p.is_sold                       AS reported_product_is_sold,
    p.sold_at                       AS reported_product_sold_at,
    p.created_at                    AS reported_product_created_at,
    p.updated_at                    AS reported_product_updated_at,

    -- Reported Product'un sahibi (varsa ürün üzerinden satıcı)
    p.user_id                       AS reported_product_seller_user_id,
    seller.first_name               AS reported_product_seller_first_name,
    seller.last_name                AS reported_product_seller_last_name,
    seller.email                    AS reported_product_seller_email,
    seller.department               AS reported_product_seller_department,
    seller.class_level              AS reported_product_seller_class_level,
    seller.profile_photo_url        AS reported_product_seller_profile_photo_url,

    -- Reported User (varsa)
    r.reported_user_id              AS reported_user_id,
    reported_u.first_name           AS reported_user_first_name,
    reported_u.last_name            AS reported_user_last_name,
    reported_u.email                AS reported_user_email,
    reported_u.department           AS reported_user_department,
    reported_u.class_level          AS reported_user_class_level,
    reported_u.profile_photo_url    AS reported_user_profile_photo_url,

    -- Reviewed By (admin / inceleyen kullanıcı - varsa)
    r.reviewed_by                   AS reviewed_by_user_id,
    reviewer.first_name             AS reviewed_by_first_name,
    reviewer.last_name              AS reviewed_by_last_name,
    reviewer.email                  AS reviewed_by_email,
    reviewer.department             AS reviewed_by_department,
    reviewer.class_level            AS reviewed_by_class_level,
    reviewer.profile_photo_url      AS reviewed_by_profile_photo_url

FROM
    public.t_reports AS r
        INNER JOIN public.t_users AS reporter
                   ON r.reporter_user_id = reporter.id

        -- targetlar opsiyonel olduğu için LEFT JOIN
        LEFT JOIN public.t_products AS p
                  ON r.reported_product_id = p.id

        LEFT JOIN public.t_users AS seller
                  ON p.user_id = seller.id

        LEFT JOIN public.t_users AS reported_u
                  ON r.reported_user_id = reported_u.id

        LEFT JOIN public.t_users AS reviewer
                  ON r.reviewed_by = reviewer.id;
