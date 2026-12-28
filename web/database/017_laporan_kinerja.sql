-- Hasil kerja yang dikirim karyawan. Setelah disetujui HR, jumlahnya
-- ditambahkan ke pencapaian target.
CREATE TABLE performance_reports (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  target_id INT UNSIGNED NULL COMMENT 'Kosong untuk hasil kerja di luar target',
  period CHAR(7) NOT NULL COMMENT 'YYYY-MM',
  title VARCHAR(100) NOT NULL COMMENT 'Nama target atau hasil kerjanya',
  unit VARCHAR(30) NULL,
  amount BIGINT UNSIGNED NULL,
  note VARCHAR(1000) NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  review_note VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_performance_reports_employee (employee_id, created_at),
  KEY ix_performance_reports_status (status),
  CONSTRAINT fk_performance_reports_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
  CONSTRAINT fk_performance_reports_target FOREIGN KEY (target_id) REFERENCES performance_targets (id) ON DELETE SET NULL,
  CONSTRAINT fk_performance_reports_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE attachments
  ADD COLUMN performance_report_id INT UNSIGNED NULL AFTER plan_id,
  ADD CONSTRAINT fk_attachments_performance_report FOREIGN KEY (performance_report_id) REFERENCES performance_reports (id);
