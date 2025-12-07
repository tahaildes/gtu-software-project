CREATE OR REPLACE VIEW public.v_auction_bid AS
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

       tu.id          AS user_id,
       tu.email       AS user_email,
       tu.first_name  AS user_first_name,
       tu.last_name   AS user_last_name,
       tu.department  AS user_department
FROM public.t_auction_bids tab
         INNER JOIN
     public.t_auctions ta ON tab.auction_id = ta.id
         INNER JOIN
     public.t_users tu ON tab.user_id = tu.id;