-- ÍKORA v1.6: cria uma base nova sem apagar bases anteriores.
CREATE DATABASE IF NOT EXISTS ikora_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ikora_db;
CREATE TABLE IF NOT EXISTS admins (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(140) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS submissions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, public_code VARCHAR(32) NOT NULL UNIQUE,
 owner_name VARCHAR(180) NOT NULL, owner_email VARCHAR(190) NOT NULL, owner_phone VARCHAR(50) NOT NULL,
 partner_type VARCHAR(80) NOT NULL, property_name VARCHAR(180) NOT NULL, property_type VARCHAR(100) NOT NULL,
 province VARCHAR(100) NOT NULL, municipality VARCHAR(120) NOT NULL, neighborhood VARCHAR(140) NOT NULL,
 address_reference VARCHAR(255) NOT NULL, capacity TINYINT UNSIGNED NOT NULL, bedrooms TINYINT UNSIGNED NULL,
 bathrooms TINYINT UNSIGNED NULL, nightly_price DECIMAL(12,2) NOT NULL,
 confirmation_mode VARCHAR(60) NOT NULL, availability VARCHAR(60) NOT NULL DEFAULT 'A confirmar',
 amenities_json JSON NULL, description TEXT NOT NULL,
 status ENUM('Em análise','Aprovado','Rejeitado','Correcções solicitadas') NOT NULL DEFAULT 'Em análise',
 review_note TEXT NULL, reviewed_by BIGINT UNSIGNED NULL, reviewed_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_submissions_admin FOREIGN KEY (reviewed_by) REFERENCES admins(id) ON DELETE SET NULL,
 INDEX idx_submissions_status(status), INDEX idx_submissions_created(created_at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS submission_photos (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, submission_id BIGINT UNSIGNED NOT NULL,
 stored_name VARCHAR(255) NOT NULL, original_name VARCHAR(255) NOT NULL, mime_type VARCHAR(80) NOT NULL,
 file_size INT UNSIGNED NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_photos_submission FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS review_history (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, submission_id BIGINT UNSIGNED NOT NULL,
 admin_id BIGINT UNSIGNED NOT NULL, old_status VARCHAR(60) NOT NULL, new_status VARCHAR(60) NOT NULL,
 note TEXT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_history_submission FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
 CONSTRAINT fk_history_admin FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE RESTRICT
) ENGINE=InnoDB;
