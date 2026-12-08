CREATE DATABASE IF NOT EXISTS licensedb;

USE licensedb;

-- One row = one licensed server. `product` ties the license to one game / resource / app;
-- NULL means the license is valid for every product.
CREATE TABLE IF NOT EXISTS licenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip_address VARCHAR(255) NOT NULL,
    servername VARCHAR(255) NOT NULL,
    product VARCHAR(255) NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX (ip_address)
);

-- Upgrading from the first version (no product column):
-- ALTER TABLE licenses ADD COLUMN product VARCHAR(255) NULL AFTER servername;
