-- Barang dan fasilitas kantor yang bisa dipinjam, beserta peminjamannya.
-- Unit yang tersedia dihitung dari peminjaman, jadi `stock` selalu jumlah aslinya.
CREATE TABLE facility_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  category ENUM('electronic', 'vehicle', 'room', 'equipment', 'other') NOT NULL,
  stock SMALLINT UNSIGNED NOT NULL,
  item_condition ENUM('good', 'service', 'broken') NOT NULL DEFAULT 'good',
  is_active TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Barang yang dihapus disimpan untuk riwayatnya',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_facility_items_company (company_id, is_active, name),
  CONSTRAINT fk_facility_items_company FOREIGN KEY (company_id) REFERENCES companies (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE facility_loans (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  item_id INT UNSIGNED NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  borrow_on DATE NOT NULL,
  return_on DATE NOT NULL COMMENT 'Rencana kembali. Terlambat kalau masih borrowed setelah tanggal ini',
  purpose VARCHAR(200) NOT NULL,
  status ENUM('pending', 'approved', 'borrowed', 'returned', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  review_note VARCHAR(500) NULL,
  handed_at DATETIME NULL COMMENT 'Barang diserahkan ke karyawan',
  returned_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_facility_loans_employee (employee_id, id),
  KEY ix_facility_loans_item (item_id, status),
  CONSTRAINT fk_facility_loans_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
  CONSTRAINT fk_facility_loans_item FOREIGN KEY (item_id) REFERENCES facility_items (id),
  CONSTRAINT fk_facility_loans_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
