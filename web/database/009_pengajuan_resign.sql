-- Pengajuan resign dari aplikasi karyawan. HR yang memutuskan di web admin.
CREATE TABLE resignations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  last_day DATE NOT NULL COMMENT 'Hari kerja terakhir',
  reason VARCHAR(500) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  review_note VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_resignations_employee (employee_id, created_at),
  KEY ix_resignations_status (status),
  CONSTRAINT fk_resignations_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
  CONSTRAINT fk_resignations_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
