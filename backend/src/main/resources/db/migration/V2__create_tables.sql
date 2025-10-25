-- ============================================
-- KULLANICILAR VE KATEGORILER
-- ============================================

CREATE TABLE t_users
(
    id                BIGSERIAL PRIMARY KEY,
    email             VARCHAR(255) UNIQUE NOT NULL,
    password          VARCHAR(255)        NOT NULL,
    first_name        VARCHAR(100)        NOT NULL,
    last_name         VARCHAR(100)        NOT NULL,
    department        VARCHAR(100)        NOT NULL,
    class_level       VARCHAR(50),
    phone_number      VARCHAR(20),
    profile_photo_url VARCHAR(500),
    about             TEXT,
    donation_points   INTEGER   DEFAULT 5 NOT NULL,
    is_email_verified BOOLEAN   DEFAULT FALSE,
    is_active         BOOLEAN   DEFAULT TRUE,
    is_phone_visible  BOOLEAN   DEFAULT FALSE,
    role              user_role DEFAULT 'USER',
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at     TIMESTAMP,

    CONSTRAINT chk_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@gtu\.edu\.tr$'),
    CONSTRAINT chk_donation_points CHECK (donation_points >= 0),
    CONSTRAINT chk_phone_format CHECK (phone_number IS NULL OR phone_number ~* '^\+?[0-9]{10,15}$')
);

CREATE TABLE t_categories
(
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_url    VARCHAR(500),
    order_index INTEGER,
    is_active   BOOLEAN   DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE t_subcategories
(
    id          BIGSERIAL PRIMARY KEY,
    category_id BIGINT       NOT NULL REFERENCES t_categories (id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    order_index INTEGER,
    is_active   BOOLEAN   DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_subcategory_name UNIQUE (category_id, name)
);

CREATE TABLE t_verification_tokens
(
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT              NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    token       VARCHAR(255) UNIQUE NOT NULL,
    expiry_date TIMESTAMP           NOT NULL,
    is_used     BOOLEAN   DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE t_password_reset_tokens
(
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT              NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    token       VARCHAR(255) UNIQUE NOT NULL,
    expiry_date TIMESTAMP           NOT NULL,
    is_used     BOOLEAN   DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- URUNLER ILE ILGILI TABLOLAR
-- ============================================

CREATE TABLE t_products
(
    id               BIGSERIAL PRIMARY KEY,
    user_id          BIGINT            NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    category_id      BIGINT            NOT NULL REFERENCES t_categories (id),
    subcategory_id   BIGINT REFERENCES t_subcategories (id),
    title            VARCHAR(100)      NOT NULL,
    description      TEXT              NOT NULL,
    price            DECIMAL(10, 2),
    is_free          BOOLEAN        DEFAULT FALSE,
    is_negotiable    BOOLEAN        DEFAULT FALSE,
    condition_status product_condition NOT NULL,
    status           product_status DEFAULT 'ACTIVE',
    view_count       INTEGER        DEFAULT 0,
    favorite_count   INTEGER        DEFAULT 0,
    meeting_location VARCHAR(200),
    delivery_method  VARCHAR(50),
    is_sold          BOOLEAN        DEFAULT FALSE,
    sold_at          TIMESTAMP,
    buyer_id         BIGINT REFERENCES t_users (id),
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,

    -- Kitap için
    author           VARCHAR(200),
    isbn             VARCHAR(20),
    publication_year INTEGER,
    department       VARCHAR(100),
    course_code      VARCHAR(50),
    semester         VARCHAR(20),

    -- Elektronik için
    brand            VARCHAR(100),
    model            VARCHAR(100),
    model_year       INTEGER,
    has_warranty     BOOLEAN,
    warranty_months  INTEGER,

    -- Ev eşyası için
    color            VARCHAR(50),
    material         VARCHAR(100),
    dimensions       VARCHAR(100),
    size_category    VARCHAR(20),

    CONSTRAINT chk_price_or_free CHECK (
        (is_free = TRUE AND price IS NULL) OR
        (is_free = FALSE AND price > 0)
        ),
    CONSTRAINT chk_view_count CHECK (view_count >= 0),
    CONSTRAINT chk_favorite_count CHECK (favorite_count >= 0)
);

CREATE TABLE t_product_images
(
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT       NOT NULL REFERENCES t_products (id) ON DELETE CASCADE,
    image_url   VARCHAR(500) NOT NULL,
    is_main     BOOLEAN   DEFAULT FALSE,
    order_index INTEGER      NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_main_image UNIQUE (product_id, is_main) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE t_favorites
(
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES t_products (id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_user_product_favorite UNIQUE (user_id, product_id)
);

CREATE TABLE t_free_product_applications
(
    id                        BIGSERIAL PRIMARY KEY,
    product_id                BIGINT  NOT NULL REFERENCES t_products (id) ON DELETE CASCADE,
    applicant_user_id         BIGINT  NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    application_message       VARCHAR(200),
    applicant_donation_points INTEGER NOT NULL,
    status                    application_status DEFAULT 'PENDING',
    applied_at                TIMESTAMP          DEFAULT CURRENT_TIMESTAMP,
    reviewed_at               TIMESTAMP,
    delivery_confirmed        BOOLEAN            DEFAULT FALSE,
    delivery_confirmed_at     TIMESTAMP,
    CONSTRAINT uq_user_product_application UNIQUE (product_id, applicant_user_id)
);

CREATE TABLE t_donation_point_history
(
    id                     BIGSERIAL PRIMARY KEY,
    user_id                BIGINT                NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    action_type            donation_point_action NOT NULL,
    points_change          INTEGER               NOT NULL,
    description            TEXT,
    related_product_id     BIGINT REFERENCES t_products (id),
    related_application_id BIGINT REFERENCES t_free_product_applications (id),
    previous_points        INTEGER               NOT NULL,
    new_points             INTEGER               NOT NULL,
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_points_calculation CHECK (previous_points + points_change = new_points)
);

-- ============================================
-- ACIK ARTIRMA TABLOLARI
-- ============================================

CREATE TABLE t_auctions
(
    id                    BIGSERIAL PRIMARY KEY,
    product_id            BIGINT UNIQUE  NOT NULL REFERENCES t_products (id) ON DELETE CASCADE,
    starting_price        DECIMAL(10, 2) NOT NULL,
    current_price         DECIMAL(10, 2) NOT NULL,
    minimum_bid_increment DECIMAL(10, 2) NOT NULL,
    start_time            TIMESTAMP      NOT NULL,
    end_time              TIMESTAMP      NOT NULL,
    extension_count       INTEGER        DEFAULT 0,
    status                auction_status DEFAULT 'ACTIVE',
    winner_user_id        BIGINT REFERENCES t_users (id),
    total_bid_count       INTEGER        DEFAULT 0,
    created_at            TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_auction_prices CHECK (current_price >= starting_price),
    CONSTRAINT chk_auction_times CHECK (end_time > start_time),
    CONSTRAINT chk_bid_increment CHECK (minimum_bid_increment > 0),
    CONSTRAINT chk_extension_count CHECK (extension_count >= 0 AND extension_count <= 3)
);

CREATE TABLE t_auction_bids
(
    id         BIGSERIAL PRIMARY KEY,
    auction_id BIGINT         NOT NULL REFERENCES t_auctions (id) ON DELETE CASCADE,
    user_id    BIGINT         NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    bid_amount DECIMAL(10, 2) NOT NULL,
    is_winning BOOLEAN   DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_bid_amount CHECK (bid_amount > 0)
);

-- ============================================
-- BILDIRIMLER VE RAPORLAR
-- ============================================

CREATE TABLE t_notifications
(
    id                     BIGSERIAL PRIMARY KEY,
    user_id                BIGINT            NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    type                   notification_type NOT NULL,
    title                  VARCHAR(200)      NOT NULL,
    message                TEXT              NOT NULL,
    related_product_id     BIGINT            REFERENCES t_products (id) ON DELETE SET NULL,
    related_auction_id     BIGINT            REFERENCES t_auctions (id) ON DELETE SET NULL,
    related_application_id BIGINT            REFERENCES t_free_product_applications (id) ON DELETE SET NULL,
    is_read                BOOLEAN   DEFAULT FALSE,
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at                TIMESTAMP
);

CREATE TABLE t_reports
(
    id                  BIGSERIAL PRIMARY KEY,
    reporter_user_id    BIGINT        NOT NULL REFERENCES t_users (id) ON DELETE CASCADE,
    reported_product_id BIGINT        REFERENCES t_products (id) ON DELETE SET NULL,
    reported_user_id    BIGINT        REFERENCES t_users (id) ON DELETE SET NULL,
    reason              report_reason NOT NULL,
    description         TEXT,
    status              VARCHAR(20) DEFAULT 'PENDING',
    reviewed_by         BIGINT REFERENCES t_users (id),
    reviewed_at         TIMESTAMP,
    admin_notes         TEXT,
    created_at          TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_report_target CHECK (
        reported_product_id IS NOT NULL OR reported_user_id IS NOT NULL
        )
);