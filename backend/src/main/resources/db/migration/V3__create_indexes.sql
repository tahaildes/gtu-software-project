-- ============================================
-- PERFORMANS INDEKSLERI
-- ============================================

-- Users
CREATE INDEX idx_users_email ON t_users (email);
CREATE INDEX idx_users_donation_points ON t_users (donation_points DESC);
CREATE INDEX idx_users_created_at ON t_users (created_at DESC);
CREATE INDEX idx_users_department ON t_users (department);

-- Products
CREATE INDEX idx_products_user_id ON t_products (user_id);
CREATE INDEX idx_products_category_id ON t_products (category_id);
CREATE INDEX idx_products_subcategory_id ON t_products (subcategory_id);
CREATE INDEX idx_products_status ON t_products (status);
CREATE INDEX idx_products_is_free ON t_products (is_free);
CREATE INDEX idx_products_price ON t_products (price);
CREATE INDEX idx_products_created_at ON t_products (created_at DESC);
CREATE INDEX idx_products_is_sold ON t_products (is_sold);
CREATE INDEX idx_products_title_search ON t_products USING gin(to_tsvector('turkish', title));
CREATE INDEX idx_products_description_search ON t_products USING gin(to_tsvector('turkish', description));
CREATE INDEX idx_products_category_price ON t_products (category_id, price);

-- Product Images
CREATE INDEX idx_product_images_product_id ON t_product_images (product_id);
CREATE INDEX idx_product_images_is_main ON t_product_images (is_main);

-- Favorites
CREATE INDEX idx_favorites_user_id ON t_favorites (user_id);
CREATE INDEX idx_favorites_product_id ON t_favorites (product_id);

-- Applications
CREATE INDEX idx_applications_product_id ON t_free_product_applications (product_id);
CREATE INDEX idx_applications_applicant_user_id ON t_free_product_applications (applicant_user_id);
CREATE INDEX idx_applications_status ON t_free_product_applications (status);
CREATE INDEX idx_applications_donation_points ON t_free_product_applications (applicant_donation_points DESC, applied_at ASC);

-- Donation History
CREATE INDEX idx_donation_history_user_id ON t_donation_point_history (user_id);
CREATE INDEX idx_donation_history_created_at ON t_donation_point_history (created_at DESC);
CREATE INDEX idx_donation_history_action_type ON t_donation_point_history (action_type);

-- Auctions
CREATE INDEX idx_auctions_product_id ON t_auctions (product_id);
CREATE INDEX idx_auctions_status ON t_auctions (status);
CREATE INDEX idx_auctions_end_time ON t_auctions (end_time);
CREATE INDEX idx_auctions_winner_user_id ON t_auctions (winner_user_id);

-- Auction Bids
CREATE INDEX idx_auction_bids_auction_id ON t_auction_bids (auction_id);
CREATE INDEX idx_auction_bids_user_id ON t_auction_bids (user_id);
CREATE INDEX idx_auction_bids_created_at ON t_auction_bids (created_at DESC);
CREATE INDEX idx_auction_bids_is_winning ON t_auction_bids (is_winning);

-- Notifications
CREATE INDEX idx_notifications_user_id ON t_notifications (user_id);
CREATE INDEX idx_notifications_is_read ON t_notifications (is_read);
CREATE INDEX idx_notifications_created_at ON t_notifications (created_at DESC);
CREATE INDEX idx_notifications_type ON t_notifications (type);

-- Reports
CREATE INDEX idx_reports_reporter_user_id ON t_reports (reporter_user_id);
CREATE INDEX idx_reports_reported_product_id ON t_reports (reported_product_id);
CREATE INDEX idx_reports_reported_user_id ON t_reports (reported_user_id);
CREATE INDEX idx_reports_status ON t_reports (status);

-- Tokens
CREATE INDEX idx_verification_tokens_token ON t_verification_tokens (token);
CREATE INDEX idx_verification_tokens_user_id ON t_verification_tokens (user_id);
CREATE INDEX idx_password_reset_tokens_token ON t_password_reset_tokens (token);
CREATE INDEX idx_password_reset_tokens_user_id ON t_password_reset_tokens (user_id);