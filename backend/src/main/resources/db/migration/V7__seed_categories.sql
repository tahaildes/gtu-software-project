-- ============================================
-- BAŞLANGIÇ VERİLERİ
-- ============================================

INSERT INTO t_categories (name, description, order_index)
VALUES ('Kitap', 'Akademik kitaplar, romanlar ve diğer yayınlar', 1),
       ('Elektronik', 'Telefon, bilgisayar, arduino ve elektronik aksesuarlar', 2),
       ('Ev Eşyası', 'Mobilya, dekorasyon ve ev kullanım eşyaları', 3);

INSERT INTO t_subcategories (category_id, name, order_index)
VALUES (1, 'Akademik Kitaplar', 1),
       (1, 'Roman ve Edebiyat', 2),
       (1, 'Ders Dışı Akademik', 3),
       (2, 'Hesap Makinesi', 1),
       (2, 'Arduino ve Geliştirme Kartları', 2),
       (2, 'Telefon ve Tablet', 3),
       (2, 'Bilgisayar', 4),
       (2, 'Bilgisayar Aksesuarları', 5),
       (2, 'Diğer Elektronik', 6),
       (3, 'Oturma Grubu', 1),
       (3, 'Sandalye ve Tabure', 2),
       (3, 'Masa', 3),
       (3, 'Yatak ve Baza', 4),
       (3, 'Dolap ve Raf Sistemleri', 5),
       (3, 'Aydınlatma', 6),
       (3, 'Mutfak Eşyaları', 7),
       (3, 'Halı, Perde ve Tekstil', 8),
       (3, 'Dekorasyon', 9),
       (3, 'Diğer', 10);