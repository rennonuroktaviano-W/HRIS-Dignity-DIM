-- Data barang yang lengkap, dan data tiap unitnya.
-- Barang lama yang belum punya unit tetap memakai `stock` dan `item_condition`
-- sampai HR mengisi unitnya. Setelah itu keduanya mengikuti isi `facility_units`.
ALTER TABLE facility_items
  ADD COLUMN brand VARCHAR(60) NULL,
  ADD COLUMN model VARCHAR(100) NULL,
  ADD COLUMN location VARCHAR(100) NULL COMMENT 'Tempat barang disimpan',
  ADD COLUMN specification VARCHAR(500) NULL,
  ADD COLUMN photo_path VARCHAR(255) NULL,
  ADD COLUMN purchased_on DATE NULL,
  ADD COLUMN price INT UNSIGNED NULL COMMENT 'Harga beli per unit',
  ADD COLUMN vendor VARCHAR(100) NULL,
  ADD COLUMN warranty_until DATE NULL,
  ADD COLUMN accessories VARCHAR(300) NULL COMMENT 'Misalnya charger dan tas',
  ADD COLUMN note VARCHAR(500) NULL;

CREATE TABLE facility_units (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  item_id INT UNSIGNED NOT NULL,
  unit_number VARCHAR(60) NOT NULL COMMENT 'Nomor barang dari kantor',
  serial_number VARCHAR(100) NULL,
  color VARCHAR(40) NULL,
  unit_condition ENUM('good', 'service', 'broken') NOT NULL DEFAULT 'good',
  is_active TINYINT(1) NULL DEFAULT 1 COMMENT 'NULL kalau dihapus, supaya nomornya bisa dipakai lagi',
  PRIMARY KEY (id),
  UNIQUE KEY uq_facility_units_number (company_id, unit_number, is_active),
  UNIQUE KEY uq_facility_units_serial (company_id, serial_number, is_active),
  KEY ix_facility_units_item (item_id, is_active),
  CONSTRAINT fk_facility_units_company FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE,
  CONSTRAINT fk_facility_units_item FOREIGN KEY (item_id) REFERENCES facility_items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Unit yang diserahkan untuk satu peminjaman. Tetap ada setelah dikembalikan.
CREATE TABLE facility_loan_units (
  loan_id INT UNSIGNED NOT NULL,
  unit_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (loan_id, unit_id),
  KEY ix_facility_loan_units_unit (unit_id),
  CONSTRAINT fk_facility_loan_units_loan FOREIGN KEY (loan_id) REFERENCES facility_loans (id) ON DELETE CASCADE,
  CONSTRAINT fk_facility_loan_units_unit FOREIGN KEY (unit_id) REFERENCES facility_units (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
