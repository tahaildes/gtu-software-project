-- ============================================
-- V22: DONATION AUCTION SYSTEM
-- ============================================

-- 1. Add reserved_points column to t_users table
ALTER TABLE t_users
ADD COLUMN reserved_points INTEGER DEFAULT 0 NOT NULL;

-- Add constraint to ensure available points are non-negative
ALTER TABLE t_users
ADD CONSTRAINT chk_available_points CHECK (donation_points - reserved_points >= 0);

-- 2. Create donation_auction_status enum
CREATE TYPE donation_auction_status AS ENUM ('ACTIVE', 'ENDED', 'CANCELLED');

-- 3. Create t_donation_auctions table
CREATE TABLE t_donation_auctions
(
    id                    BIGSERIAL PRIMARY KEY,
    product_id            BIGINT UNIQUE NOT NULL REFERENCES t_products (id) ON DELETE CASCADE,
    starting_points       INTEGER       NOT NULL,
    current_points        INTEGER       NOT NULL,
    minimum_bid_increment INTEGER       NOT NULL,
    start_time            TIMESTAMP     NOT NULL,
    end_time              TIMESTAMP     NOT NULL,
    status                donation_auction_status DEFAULT 'ACTIVE',
    winner_user_id        BIGINT REFERENCES t_users (id),
    total_bid_count       INTEGER                 DEFAULT 0,
    created_at            TIMESTAMP               DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP               DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_donation_auction_points CHECK (current_points >= starting_points),
    CONSTRAINT chk_donation_auction_times CHECK (end_time > start_time),
    CONSTRAINT chk_donation_bid_increment CHECK (minimum_bid_increment > 0),
    CONSTRAINT chk_donation_starting_points CHECK (starting_points > 0)
);

-- 4. Create t_donation_auction_bids table
CREATE TABLE t_donation_auction_bids
(
    id                  BIGSERIAL PRIMARY KEY,
    donation_auction_id BIGINT  NOT NULL REFERENCES t_donation_auctions (id) ON DELETE CASCADE,
    user_id             BIGINT  NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    bid_points          INTEGER NOT NULL,
    is_winning          BOOLEAN   DEFAULT FALSE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_donation_bid_points CHECK (bid_points > 0)
);

-- 5. Create indexes for performance
CREATE INDEX idx_users_reserved_points ON t_users (reserved_points);
CREATE INDEX idx_donation_auctions_product_id ON t_donation_auctions (product_id);
CREATE INDEX idx_donation_auctions_status ON t_donation_auctions (status);
CREATE INDEX idx_donation_auctions_end_time ON t_donation_auctions (end_time);
CREATE INDEX idx_donation_auctions_winner_user_id ON t_donation_auctions (winner_user_id);
CREATE INDEX idx_donation_auction_bids_auction_id ON t_donation_auction_bids (donation_auction_id);
CREATE INDEX idx_donation_auction_bids_user_id ON t_donation_auction_bids (user_id);
CREATE INDEX idx_donation_auction_bids_created_at ON t_donation_auction_bids (created_at DESC);
CREATE INDEX idx_donation_auction_bids_is_winning ON t_donation_auction_bids (is_winning);

-- 6. Create view for active donation auctions
CREATE OR REPLACE VIEW v_active_donation_auctions AS
SELECT da.*,
       p.title                                                                         AS product_title,
       p.description                                                                   AS product_description,
       (SELECT image_url
        FROM t_product_images
        WHERE product_id = p.id
          AND is_main = TRUE
        LIMIT 1)                                                                       AS main_image_url,
       u.first_name || ' ' || u.last_name                                              AS donor_name,
       u.donation_points                                                               AS donor_donation_points,
       EXTRACT(EPOCH FROM (da.end_time - CURRENT_TIMESTAMP))                           AS seconds_remaining
FROM t_donation_auctions da
         JOIN t_products p ON da.product_id = p.id
         JOIN t_users u ON p.user_id = u.id
WHERE da.status = 'ACTIVE'
  AND da.end_time > CURRENT_TIMESTAMP
ORDER BY da.end_time ASC;

-- 7. Add notification support for donation auctions
ALTER TABLE t_notifications
ADD COLUMN related_donation_auction_id BIGINT REFERENCES t_donation_auctions (id) ON DELETE SET NULL;

CREATE INDEX idx_notifications_donation_auction_id ON t_notifications (related_donation_auction_id);

-- 8. Update donation_point_action enum to include auction-related actions
ALTER TYPE donation_point_action ADD VALUE 'DONATION_AUCTION_BID_PLACED';
ALTER TYPE donation_point_action ADD VALUE 'DONATION_AUCTION_BID_REFUNDED';
ALTER TYPE donation_point_action ADD VALUE 'DONATION_AUCTION_WON';
ALTER TYPE donation_point_action ADD VALUE 'DONATION_AUCTION_LOST';
ALTER TYPE donation_point_action ADD VALUE 'DONATION_AUCTION_RECEIVED';

-- 9. Update notification_type enum to include donation auction notifications
ALTER TYPE notification_type ADD VALUE 'DONATION_AUCTION_OUTBID';
ALTER TYPE notification_type ADD VALUE 'DONATION_AUCTION_WON';
ALTER TYPE notification_type ADD VALUE 'DONATION_AUCTION_LOST';
ALTER TYPE notification_type ADD VALUE 'DONATION_AUCTION_ENDING_SOON';

-- 10. Create trigger to update donation auction updated_at timestamp
CREATE OR REPLACE FUNCTION update_donation_auction_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_donation_auction_updated_at
    BEFORE UPDATE
    ON t_donation_auctions
    FOR EACH ROW
EXECUTE FUNCTION update_donation_auction_updated_at();

-- 11. Create trigger to automatically update donation auction current_points and total_bid_count
CREATE OR REPLACE FUNCTION update_donation_auction_on_bid()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_winning = TRUE THEN
        -- Update previous winning bid to not winning
        UPDATE t_donation_auction_bids
        SET is_winning = FALSE
        WHERE donation_auction_id = NEW.donation_auction_id
          AND id != NEW.id
          AND is_winning = TRUE;

        -- Update auction current_points and increment bid count
        UPDATE t_donation_auctions
        SET current_points  = NEW.bid_points,
            total_bid_count = total_bid_count + 1
        WHERE id = NEW.donation_auction_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_donation_auction_on_bid
    AFTER INSERT
    ON t_donation_auction_bids
    FOR EACH ROW
EXECUTE FUNCTION update_donation_auction_on_bid();
