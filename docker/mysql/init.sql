-- ============================================================
-- AI SQL Analyst — Sample business schema + seed data
-- ============================================================

CREATE TABLE IF NOT EXISTS categories (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(255) UNIQUE NOT NULL,
  city       VARCHAR(100),
  country    VARCHAR(10) DEFAULT 'US',
  segment    ENUM('consumer','corporate','home_office') DEFAULT 'consumer',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  category_id INT,
  cost        DECIMAL(10,2) NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  stock       INT DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  status      ENUM('pending','processing','shipped','delivered','cancelled') DEFAULT 'pending',
  total       DECIMAL(12,2) DEFAULT 0.00,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  qty        INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id)   REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS employees (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  department VARCHAR(100),
  salary     DECIMAL(10,2),
  hire_date  DATE,
  manager_id INT,
  FOREIGN KEY (manager_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS sales_targets (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  year       INT NOT NULL,
  month      INT NOT NULL,
  target     DECIMAL(12,2) NOT NULL,
  actual     DECIMAL(12,2) DEFAULT 0.00
);

-- ── SEED DATA ──────────────────────────────────────────────

INSERT INTO categories (name) VALUES
  ('Electronics'),('Clothing'),('Books'),('Home & Garden'),('Sports');

INSERT INTO customers (name, email, city, country, segment, created_at) VALUES
  ('Alice Johnson',   'alice@example.com',   'New York',      'US', 'consumer',    '2024-01-05'),
  ('Bob Smith',       'bob@example.com',     'Los Angeles',   'US', 'corporate',   '2024-01-12'),
  ('Carol White',     'carol@example.com',   'Chicago',       'US', 'consumer',    '2024-02-03'),
  ('David Brown',     'david@example.com',   'Houston',       'US', 'home_office', '2024-02-18'),
  ('Eva Martinez',    'eva@example.com',     'Phoenix',       'US', 'consumer',    '2024-03-07'),
  ('Frank Wilson',    'frank@example.com',   'Philadelphia',  'US', 'corporate',   '2024-03-22'),
  ('Grace Lee',       'grace@example.com',   'San Antonio',   'US', 'consumer',    '2024-04-01'),
  ('Hank Taylor',     'hank@example.com',    'San Diego',     'US', 'corporate',   '2024-04-15'),
  ('Iris Anderson',   'iris@example.com',    'Dallas',        'US', 'home_office', '2024-05-02'),
  ('Jack Thomas',     'jack@example.com',    'San Jose',      'US', 'consumer',    '2024-05-20'),
  ('Karen Jackson',   'karen@example.com',   'Austin',        'US', 'corporate',   '2024-06-10'),
  ('Leo Harris',      'leo@example.com',     'Jacksonville',  'US', 'consumer',    '2024-06-25'),
  ('Mia Robinson',    'mia@example.com',     'Columbus',      'US', 'home_office', '2024-07-08'),
  ('Nate Clark',      'nate@example.com',    'Charlotte',     'US', 'consumer',    '2024-07-19'),
  ('Olivia Lewis',    'olivia@example.com',  'Indianapolis',  'US', 'corporate',   '2024-08-03');

INSERT INTO products (name, category_id, cost, price, stock) VALUES
  ('Laptop Pro 15',              1,  600.00, 1199.99,  50),
  ('Wireless Mouse',             1,   12.00,   29.99, 200),
  ('USB-C Hub 7-in-1',           1,   18.00,   49.99, 150),
  ('Running Shoes Pro',          5,   35.00,   89.99, 120),
  ('Winter Parka Jacket',        2,   45.00,  149.99,  80),
  ('Python Mastery Cookbook',    3,   20.00,   39.99, 300),
  ('Steel Garden Trowel',        4,    8.00,   19.99, 400),
  ('Non-Slip Yoga Mat',          5,   15.00,   34.99, 250),
  ('Noise Cancelling Headphones',1,   80.00,  249.99,  60),
  ('Mechanical Keyboard RGB',    1,   55.00,  129.99,  90),
  ('Smart LED Desk Lamp',        4,   22.00,   59.99, 175),
  ('Compression Running Socks',  5,    4.00,   12.99, 600),
  ('React & TypeScript Guide',   3,   18.00,   44.99, 220),
  ('Ergonomic Office Chair',     4,  180.00,  449.99,  30),
  ('Protein Shaker Bottle',      5,    6.00,   18.99, 350);

INSERT INTO orders (customer_id, status, total, created_at) VALUES
  ( 1,'delivered', 1229.98,'2025-01-05 10:00:00'),
  ( 2,'delivered',  179.98,'2025-01-12 14:30:00'),
  ( 3,'shipped',    249.99,'2025-02-03 09:15:00'),
  ( 4,'delivered',   89.99,'2025-02-18 11:45:00'),
  ( 5,'processing',  429.97,'2025-03-07 16:00:00'),
  ( 6,'delivered',   39.99,'2025-03-22 08:20:00'),
  ( 7,'cancelled',  149.99,'2025-04-01 13:00:00'),
  ( 8,'delivered',  129.99,'2025-04-15 17:30:00'),
  ( 9,'delivered',   54.98,'2025-05-02 10:10:00'),
  (10,'shipped',   1449.98,'2025-05-20 12:00:00'),
  ( 1,'delivered',  299.98,'2025-06-03 11:00:00'),
  (11,'delivered',  499.99,'2025-06-15 14:00:00'),
  (12,'processing',  69.98,'2025-07-01 09:30:00'),
  (13,'delivered',  189.98,'2025-07-10 15:45:00'),
  (14,'delivered',  449.99,'2025-08-01 10:00:00'),
  (15,'shipped',    119.98,'2025-08-20 13:00:00'),
  ( 2,'delivered',  249.99,'2025-09-05 11:30:00'),
  ( 5,'delivered',  139.98,'2025-09-18 16:00:00'),
  ( 3,'delivered',   44.99,'2025-10-02 08:45:00'),
  ( 8,'pending',    179.99,'2025-10-25 10:00:00');

INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES
  ( 1, 1, 1, 1199.99),( 1, 2, 1,   29.99),
  ( 2, 5, 1,  149.99),( 2, 4, 1,   89.99),
  ( 3, 9, 1,  249.99),
  ( 4, 4, 1,   89.99),
  ( 5, 1, 1, 1199.99),( 5, 7, 1,   19.99),( 5, 3, 1, 49.99),
  ( 6, 6, 1,   39.99),
  ( 7, 5, 1,  149.99),
  ( 8,10, 1,  129.99),
  ( 9, 8, 1,   34.99),( 9, 7, 1,   19.99),
  (10, 1, 1, 1199.99),(10, 9, 1,  249.99),
  (11, 9, 1,  249.99),(11, 2, 2,   29.99),
  (12,11, 1,   59.99),(12, 7, 1,   19.99),
  (13, 5, 1,  149.99),(13, 4, 1,   89.99),
  (14,14, 1,  449.99),
  (15,12, 2,   12.99),(15, 8, 1,   34.99),(15, 2, 1, 29.99),
  (16, 9, 1,  249.99),
  (17, 3, 1,   49.99),(17, 2, 1,   29.99),(17,12, 4, 12.99),
  (18, 5, 1,  149.99),(18, 8, 1,   34.99),
  (19,13, 1,   44.99),
  (20, 1, 1, 1199.99),(20,11, 1,   59.99);

INSERT INTO employees (name, department, salary, hire_date, manager_id) VALUES
  ('Sarah Connor', 'Engineering',  120000, '2020-03-15', NULL),
  ('John Reese',   'Engineering',   95000, '2021-06-01',    1),
  ('Amy Pond',     'Marketing',     85000, '2021-09-10', NULL),
  ('Luke Skywalker','Sales',        90000, '2022-01-20', NULL),
  ('Leia Organa',  'Sales',         82000, '2022-04-05',    4),
  ('Han Solo',     'Engineering',  105000, '2022-07-12',    1),
  ('Rey Nobody',   'Marketing',     78000, '2023-01-08',    3),
  ('Finn FN2187',  'Sales',         75000, '2023-05-22',    4);

INSERT INTO sales_targets (year, month, target, actual) VALUES
  (2025,1,50000,48200),(2025,2,52000,55300),(2025,3,55000,51800),
  (2025,4,55000,59100),(2025,5,60000,62400),(2025,6,60000,68700),
  (2025,7,65000,63200),(2025,8,65000,71500),(2025,9,70000,69800),
  (2025,10,70000,74200),(2025,11,75000,72100),(2025,12,80000,0);
