-- ============================================
-- TRIGGER FONKSIYONLARI VE TRIGGER'LAR
-- ============================================

-- Updated_at otomatik guncelleme
CREATE
OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at
= CURRENT_TIMESTAMP;
RETURN NEW;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_products_updated_at
    BEFORE UPDATE
    ON t_products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE
    ON t_users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_auctions_updated_at
    BEFORE UPDATE
    ON t_auctions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Favori count guncelleme
CREATE
OR REPLACE FUNCTION update_product_favorite_count()
RETURNS TRIGGER AS $$
BEGIN
    IF
TG_OP = 'INSERT' THEN
UPDATE t_products
SET favorite_count = favorite_count + 1
WHERE id = NEW.product_id;
RETURN NEW;
ELSIF
TG_OP = 'DELETE' THEN
UPDATE t_products
SET favorite_count = favorite_count - 1
WHERE id = OLD.product_id;
RETURN OLD;
END IF;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_favorite_count
    AFTER INSERT OR
DELETE
ON t_favorites
FOR EACH ROW
EXECUTE FUNCTION update_product_favorite_count();

-- Auction bid guncelleme
CREATE
OR REPLACE FUNCTION update_auction_on_bid()
RETURNS TRIGGER AS $$
BEGIN
UPDATE t_auction_bids
SET is_winning = FALSE
WHERE auction_id = NEW.auction_id
  AND is_winning = TRUE;

NEW
.
is_winning
= TRUE;

UPDATE t_auctions
SET current_price   = NEW.bid_amount,
    total_bid_count = total_bid_count + 1,
    updated_at      = CURRENT_TIMESTAMP
WHERE id = NEW.auction_id;

RETURN NEW;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_auction_bid_update
    BEFORE INSERT
    ON t_auction_bids
    FOR EACH ROW
    EXECUTE FUNCTION update_auction_on_bid();