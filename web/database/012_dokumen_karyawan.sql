-- Dokumen pribadi yang diunggah karyawan, misalnya CV dan KTP.
CREATE TABLE employee_documents (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  type ENUM('cv', 'ktp', 'kk', 'npwp', 'diploma', 'bpjs', 'bankbook', 'other') NOT NULL COMMENT 'Selain other, satu file per jenis',
  title VARCHAR(100) NULL COMMENT 'Nama dokumen untuk jenis other',
  file_path VARCHAR(255) NOT NULL,
  file_size INT UNSIGNED NOT NULL COMMENT 'Dalam byte',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_employee_documents_type (employee_id, type),
  CONSTRAINT fk_employee_documents_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
