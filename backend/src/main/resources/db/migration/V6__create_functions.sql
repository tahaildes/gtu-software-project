-- ============================================
-- YARDIMCI FONKSIYONLAR
-- ============================================

CREATE
OR REPLACE FUNCTION update_user_donation_points(
    p_user_id BIGINT,
    p_action_type donation_point_action,
    p_points_change INTEGER,
    p_description TEXT DEFAULT NULL,
    p_related_product_id BIGINT DEFAULT NULL,
    p_related_application_id BIGINT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
v_current_points INTEGER;
    v_new_points
INTEGER;
BEGIN
SELECT donation_points
INTO v_current_points
FROM t_users
WHERE id = p_user_id;

v_new_points
:= GREATEST(0, v_current_points + p_points_change);

UPDATE t_users
SET donation_points = v_new_points
WHERE id = p_user_id;

INSERT INTO t_donation_point_history (user_id, action_type, points_change, description,
                                      related_product_id, related_application_id,
                                      previous_points, new_points)
VALUES (p_user_id, p_action_type, p_points_change, p_description,
        p_related_product_id, p_related_application_id,
        v_current_points, v_new_points);
END;
$$
LANGUAGE plpgsql;


CREATE
OR REPLACE FUNCTION get_sorted_free_product_applications(p_product_id BIGINT)
RETURNS TABLE (
    application_id BIGINT,
    applicant_user_id BIGINT,
    applicant_name TEXT,
    applicant_donation_points INTEGER,
    application_message VARCHAR(200),
    applied_at TIMESTAMP,
    rank INTEGER
) AS $$
BEGIN
RETURN QUERY
SELECT a.id,
       a.applicant_user_id,
       u.first_name || ' ' || u.last_name AS applicant_name,
       a.applicant_donation_points,
       a.application_message,
       a.applied_at,
       ROW_NUMBER()                          OVER (
            ORDER BY a.applicant_donation_points DESC, a.applied_at ASC
        )::INTEGER AS rank
FROM t_free_product_applications a
         JOIN t_users u ON a.applicant_user_id = u.id
WHERE a.product_id = p_product_id
  AND a.status = 'PENDING'
ORDER BY a.applicant_donation_points DESC, a.applied_at ASC;
END;
$$
LANGUAGE plpgsql;


CREATE
OR REPLACE FUNCTION end_auction(p_auction_id BIGINT)
RETURNS VOID AS $$
DECLARE
v_winner_user_id BIGINT;
    v_product_id
BIGINT;
BEGIN
SELECT user_id
INTO v_winner_user_id
FROM t_auction_bids
WHERE auction_id = p_auction_id
  AND is_winning = TRUE LIMIT 1;

UPDATE t_auctions
SET status         = 'ENDED',
    winner_user_id = v_winner_user_id
WHERE id = p_auction_id;

IF
v_winner_user_id IS NOT NULL THEN
SELECT product_id
INTO v_product_id
FROM t_auctions
WHERE id = p_auction_id;

UPDATE t_products
SET status   = 'SOLD',
    is_sold  = TRUE,
    sold_at  = CURRENT_TIMESTAMP,
    buyer_id = v_winner_user_id
WHERE id = v_product_id;

INSERT INTO t_notifications (user_id, type, title, message, related_auction_id)
VALUES (v_winner_user_id,
        'AUCTION_WON',
        'Açık Artırmayı Kazandınız!',
        'Tebrikler! Açık artırmayı kazandınız.',
        p_auction_id);
END IF;
END;
$$
LANGUAGE plpgsql;