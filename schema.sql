-- Database Schema for MySQL
-- Use this file to initialize your MySQL database in KSWEB

CREATE DATABASE IF NOT EXISTS pltd_db;
USE pltd_db;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE,
  password_hash VARCHAR(255),
  role VARCHAR(20), -- 'admin', 'collector', 'customer'
  name VARCHAR(100),
  avatar_url TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  `key` VARCHAR(50) PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS routes (
  id VARCHAR(20) PRIMARY KEY, -- e.g., JLR-01
  name VARCHAR(100),
  address TEXT,
  collector_name VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS tariffs (
  id VARCHAR(20) PRIMARY KEY, -- e.g., TRF-A
  name VARCHAR(100),
  price INT,
  `usage` TEXT, -- pemakaian
  mcb VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS customers (
  id VARCHAR(20) PRIMARY KEY, -- e.g., PLTD-001-IMLG
  user_id INT,
  nik VARCHAR(20),
  address TEXT,
  route_id VARCHAR(20),
  tariff_id VARCHAR(20),
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(route_id) REFERENCES routes(id),
  FOREIGN KEY(tariff_id) REFERENCES tariffs(id)
);

CREATE TABLE IF NOT EXISTS collectors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  phone VARCHAR(20),
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS bills (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_id VARCHAR(20),
  month INT,
  year INT,
  route_id VARCHAR(20),
  tariff_id VARCHAR(20),
  tariff_nominal INT,
  total_ops INT,
  general_non_op INT,
  route_non_op INT,
  effective_nights INT,
  price_per_night DECIMAL(10,2),
  amount INT, -- nominal_tagihan
  amount_paid INT DEFAULT 0, -- total_dibayar
  fine INT DEFAULT 0,
  status VARCHAR(20) DEFAULT 'Belum Bayar', -- 'Belum Bayar', 'Sebagian', 'Lunas', 'Menunggak'
  notes TEXT,
  generated_by VARCHAR(100),
  generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  paid_at DATETIME NULL,
  FOREIGN KEY(customer_id) REFERENCES customers(id),
  FOREIGN KEY(route_id) REFERENCES routes(id),
  FOREIGN KEY(tariff_id) REFERENCES tariffs(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  bill_id INT,
  amount_paid INT,
  fine INT DEFAULT 0,
  notes TEXT,
  collector_id INT,
  paid_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(bill_id) REFERENCES bills(id)
);

CREATE TABLE IF NOT EXISTS bill_audit (
  id INT PRIMARY KEY AUTO_INCREMENT,
  month INT,
  year INT,
  total_ops INT,
  general_non_op INT,
  route_non_ops TEXT, -- JSON string of per-route non-ops
  generated_by VARCHAR(100),
  generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS templates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100),
  type VARCHAR(20), -- 'sheet', 'thermal'
  config TEXT, -- JSON string
  is_default TINYINT(1) DEFAULT 0
);
