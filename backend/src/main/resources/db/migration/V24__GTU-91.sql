-- ============================================
-- USER BANS TABLE
-- GTU-91: User Ban Service
-- ============================================

-- Create ban_duration enum type
CREATE TYPE ban_duration AS ENUM ('ONE_DAY', 'ONE_WEEK', 'ONE_MONTH', 'PERMANENT');

-- Create user bans table
CREATE TABLE t_user_bans
(
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT        NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    banned_by_id BIGINT        NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    reason       VARCHAR(500)  NOT NULL,
    duration     ban_duration  NOT NULL,
    expires_at   TIMESTAMP,
    is_active    BOOLEAN       DEFAULT TRUE NOT NULL,
    created_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_ban_expiry CHECK (
        (duration = 'PERMANENT' AND expires_at IS NULL) OR
        (duration != 'PERMANENT' AND expires_at IS NOT NULL)
    )
);

-- Create indexes for common queries
CREATE INDEX idx_user_bans_user_id ON t_user_bans (user_id);
CREATE INDEX idx_user_bans_user_active ON t_user_bans (user_id, is_active) WHERE is_active = TRUE;
CREATE INDEX idx_user_bans_expires_at ON t_user_bans (expires_at) WHERE is_active = TRUE AND expires_at IS NOT NULL;

-- Add comment for documentation
COMMENT ON TABLE t_user_bans IS 'Stores user ban records with duration and expiration tracking';
