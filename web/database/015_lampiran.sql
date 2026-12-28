-- Foto atau PDF yang dilampirkan di pesan tiket HR dan pengajuan resign.
-- Setiap baris hanya mengisi satu kolom induk.
CREATE TABLE attachments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL COMMENT 'Karyawan pemilik tiket atau pengajuannya',
  ticket_message_id INT UNSIGNED NULL,
  resignation_id INT UNSIGNED NULL,
  name VARCHAR(150) NULL COMMENT 'Nama asli file PDF',
  file_path VARCHAR(255) NOT NULL,
  file_size INT UNSIGNED NOT NULL COMMENT 'Dalam byte',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  CONSTRAINT fk_attachments_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
  CONSTRAINT fk_attachments_ticket_message FOREIGN KEY (ticket_message_id) REFERENCES ticket_messages (id),
  CONSTRAINT fk_attachments_resignation FOREIGN KEY (resignation_id) REFERENCES resignations (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
