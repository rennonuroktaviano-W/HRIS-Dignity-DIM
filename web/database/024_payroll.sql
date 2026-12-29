-- Gaji per periode dan komponennya. Slip dibuat dari sini, tanpa unggah file.
-- Tabel payslips dari versi lama dibiarkan dan tidak dipakai lagi.
CREATE TABLE payrolls (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  period CHAR(7) NOT NULL COMMENT 'YYYY-MM, dari tanggal 21 bulan sebelumnya sampai tanggal 20',
  bank_name VARCHAR(50) NOT NULL,
  account_number VARCHAR(30) NOT NULL,
  base_salary INT UNSIGNED NOT NULL COMMENT 'Rupiah',
  published_at DATETIME NULL COMMENT 'Kosong berarti belum terlihat karyawan',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  updated_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_payrolls_period (employee_id, period),
  CONSTRAINT fk_payrolls_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE payroll_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  payroll_id INT UNSIGNED NOT NULL,
  kind ENUM('addition', 'deduction') NOT NULL,
  name VARCHAR(60) NOT NULL,
  amount INT UNSIGNED NOT NULL COMMENT 'Rupiah',
  PRIMARY KEY (id),
  KEY ix_payroll_items_payroll (payroll_id, id),
  CONSTRAINT fk_payroll_items_payroll FOREIGN KEY (payroll_id) REFERENCES payrolls (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
