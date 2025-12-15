-- =========================
-- CATEGORIES (EN)
-- =========================
UPDATE t_categories
SET name = 'Books',
    description = 'Academic books, novels, and other publications'
WHERE name = 'Kitap';

UPDATE t_categories
SET name = 'Electronics',
    description = 'Phones, computers, Arduino boards, and electronic accessories'
WHERE name = 'Elektronik';

UPDATE t_categories
SET name = 'Home & Living',
    description = 'Furniture, decor, and household items'
WHERE name = 'Ev Eşyası';

-- =========================
-- SUBCATEGORIES (EN)
-- category_id + order_index mapping
-- =========================
-- Category 1: Books
UPDATE t_subcategories SET name = 'Academic Books'
WHERE category_id = 1 AND order_index = 1 AND name = 'Akademik Kitaplar';

UPDATE t_subcategories SET name = 'Novels & Literature'
WHERE category_id = 1 AND order_index = 2 AND name = 'Roman ve Edebiyat';

UPDATE t_subcategories SET name = 'Non-course Academic'
WHERE category_id = 1 AND order_index = 3 AND name = 'Ders Dışı Akademik';

-- Category 2: Electronics
UPDATE t_subcategories SET name = 'Calculator'
WHERE category_id = 2 AND order_index = 1 AND name = 'Hesap Makinesi';

UPDATE t_subcategories SET name = 'Arduino & Development Boards'
WHERE category_id = 2 AND order_index = 2 AND name = 'Arduino ve Geliştirme Kartları';

UPDATE t_subcategories SET name = 'Phones & Tablets'
WHERE category_id = 2 AND order_index = 3 AND name = 'Telefon ve Tablet';

UPDATE t_subcategories SET name = 'Computers'
WHERE category_id = 2 AND order_index = 4 AND name = 'Bilgisayar';

UPDATE t_subcategories SET name = 'Computer Accessories'
WHERE category_id = 2 AND order_index = 5 AND name = 'Bilgisayar Aksesuarları';

UPDATE t_subcategories SET name = 'Other Electronics'
WHERE category_id = 2 AND order_index = 6 AND name = 'Diğer Elektronik';

-- Category 3: Home & Living
UPDATE t_subcategories SET name = 'Seating Set'
WHERE category_id = 3 AND order_index = 1 AND name = 'Oturma Grubu';

UPDATE t_subcategories SET name = 'Chairs & Stools'
WHERE category_id = 3 AND order_index = 2 AND name = 'Sandalye ve Tabure';

UPDATE t_subcategories SET name = 'Tables'
WHERE category_id = 3 AND order_index = 3 AND name = 'Masa';

UPDATE t_subcategories SET name = 'Beds & Bed Bases'
WHERE category_id = 3 AND order_index = 4 AND name = 'Yatak ve Baza';

UPDATE t_subcategories SET name = 'Wardrobes & Shelving'
WHERE category_id = 3 AND order_index = 5 AND name = 'Dolap ve Raf Sistemleri';

UPDATE t_subcategories SET name = 'Lighting'
WHERE category_id = 3 AND order_index = 6 AND name = 'Aydınlatma';

UPDATE t_subcategories SET name = 'Kitchenware'
WHERE category_id = 3 AND order_index = 7 AND name = 'Mutfak Eşyaları';

UPDATE t_subcategories SET name = 'Rugs, Curtains & Textiles'
WHERE category_id = 3 AND order_index = 8 AND name = 'Halı, Perde ve Tekstil';

UPDATE t_subcategories SET name = 'Decor'
WHERE category_id = 3 AND order_index = 9 AND name = 'Dekorasyon';

UPDATE t_subcategories SET name = 'Other'
WHERE category_id = 3 AND order_index = 10 AND name = 'Diğer';
