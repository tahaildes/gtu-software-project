-- ============================================
-- ADD ICON URLS TO EXISTING CATEGORIES
-- ============================================
UPDATE t_categories SET icon_url = 'book' WHERE name = 'Books';
UPDATE t_categories SET icon_url = 'laptop' WHERE name = 'Electronics';
UPDATE t_categories SET icon_url = 'armchair' WHERE name = 'Home & Living';

-- ============================================
-- ADD NEW CATEGORIES
-- ============================================
INSERT INTO t_categories (name, description, icon_url, order_index, is_active)
VALUES 
    ('Stationery & Office', 'Office supplies, notebooks, pens, and writing materials', 'pen-tool', 4, true),
    ('Clothing & Accessories', 'Apparel, shoes, bags, and fashion accessories', 'shirt', 5, true),
    ('Sports & Hobbies', 'Fitness equipment, musical instruments, art supplies, and hobby items', 'dumbbell', 6, true),
    ('Music & Audio', 'Headphones, speakers, microphones, and audio equipment', 'headphones', 7, true),
    ('Gaming & Consoles', 'PlayStation, Xbox, Nintendo, PC gaming equipment', 'gamepad-2', 8, true),
    ('Photography & Camera', 'DSLR cameras, lenses, tripods, drones, and accessories', 'camera', 9, true),
    ('Cosmetics & Personal Care', 'Skincare, makeup, hair care, and personal hygiene products', 'sparkles', 10, true);

-- ============================================
-- ADD NEW SUBCATEGORIES
-- ============================================

-- Category 1: Books - Add more subcategories
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (1, 'Dictionaries & References', 4, true),
    (1, 'Past Exams & Notes', 5, true),
    (1, 'Magazines & Comics', 6, true),
    (1, 'Manga & Graphic Novels', 7, true);

-- Category 2: Electronics - Add more subcategories
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (2, 'Smartwatches & Wearables', 7, true),
    (2, 'Chargers & Power Banks', 8, true),
    (2, 'Cables & Adapters', 9, true),
    (2, 'USB Drives & External Storage', 10, true);

-- Category 3: Home & Living - Add more subcategories
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (3, 'Appliances (Mini Fridge, Microwave)', 11, true),
    (3, 'Small Appliances (Kettle, Blender)', 12, true),
    (3, 'Bedding & Towels', 13, true),
    (3, 'Cleaning Supplies', 14, true),
    (3, 'Plants & Planters', 15, true);

-- Category 4: Stationery & Office
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (4, 'Notebooks & Notepads', 1, true),
    (4, 'Pens & Pencils', 2, true),
    (4, 'Files & Folders', 3, true),
    (4, 'Compass, Protractor & Ruler', 4, true),
    (4, 'Sticky Notes & Paper', 5, true),
    (4, 'Stapler, Punch & Tape', 6, true),
    (4, 'Project Supplies', 7, true),
    (4, 'Other Stationery', 8, true);

-- Category 5: Clothing & Accessories
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (5, 'Outerwear (Coats, Jackets)', 1, true),
    (5, 'Tops (Shirts, Sweaters)', 2, true),
    (5, 'Bottoms (Pants, Skirts)', 3, true),
    (5, 'Footwear (Sneakers, Boots)', 4, true),
    (5, 'Bags (Backpacks, Laptop Bags)', 5, true),
    (5, 'Accessories (Watches, Jewelry)', 6, true),
    (5, 'Hats, Beanies & Scarves', 7, true),
    (5, 'Sportswear', 8, true),
    (5, 'Second-hand Clothing', 9, true),
    (5, 'Other Clothing', 10, true);

-- Category 6: Sports & Hobbies
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (6, 'Fitness Equipment (Dumbbells, Mat)', 1, true),
    (6, 'Bicycles & Accessories', 2, true),
    (6, 'Football, Basketball, Volleyball', 3, true),
    (6, 'Tennis & Badminton', 4, true),
    (6, 'Swimming Equipment', 5, true),
    (6, 'Musical Instruments (Guitar, Keyboard)', 6, true),
    (6, 'Art Supplies (Paint, Brushes)', 7, true),
    (6, 'Board Games & Cards', 8, true),
    (6, 'Camping & Outdoor', 9, true),
    (6, 'Other Sports & Hobbies', 10, true);

-- Category 7: Music & Audio
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (7, 'Headphones & Earphones', 1, true),
    (7, 'Speakers (Bluetooth, Wireless)', 2, true),
    (7, 'Microphones & Recording', 3, true),
    (7, 'Instrument Accessories', 4, true),
    (7, 'DJ Equipment', 5, true),
    (7, 'Other Audio', 6, true);

-- Category 8: Gaming & Consoles
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (8, 'PlayStation (PS4, PS5)', 1, true),
    (8, 'Xbox', 2, true),
    (8, 'Nintendo Switch', 3, true),
    (8, 'PC Gaming (Mouse, Keyboard)', 4, true),
    (8, 'Game Discs & Digital Codes', 5, true),
    (8, 'VR Headsets', 6, true),
    (8, 'Other Gaming', 7, true);

-- Category 9: Photography & Camera
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (9, 'DSLR & Mirrorless Cameras', 1, true),
    (9, 'Camera Lenses', 2, true),
    (9, 'Tripods & Stabilizers', 3, true),
    (9, 'Drones', 4, true),
    (9, 'Action Cameras', 5, true),
    (9, 'Camera Accessories', 6, true),
    (9, 'Other Photography', 7, true);

-- Category 10: Cosmetics & Personal Care
INSERT INTO t_subcategories (category_id, name, order_index, is_active)
VALUES 
    (10, 'Skincare', 1, true),
    (10, 'Makeup Products', 2, true),
    (10, 'Hair Care Products', 3, true),
    (10, 'Perfume & Deodorant', 4, true),
    (10, 'Shaving & Grooming', 5, true),
    (10, 'Health & Wellness', 6, true),
    (10, 'Other Personal Care', 7, true);
