-- Notifikasi untuk aplikasi karyawan dan perangkat yang boleh dikirimi.
CREATE TABLE notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  type VARCHAR(20) NOT NULL COMMENT 'Fitur yang dibuka saat notifikasi diketuk',
  target_id BIGINT UNSIGNED NULL COMMENT 'Baris yang dibahas, misalnya ID pengumuman',
  title VARCHAR(150) NOT NULL,
  body VARCHAR(300) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  read_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY ix_notifications_employee (employee_id, id),
  KEY ix_notifications_unread (employee_id, read_at),
  KEY ix_notifications_target (type, target_id),
  CONSTRAINT fk_notifications_employee FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Terikat ke sesi login, jadi perangkat yang keluar tidak dikirimi lagi.
CREATE TABLE push_devices (
  endpoint_hash BINARY(32) NOT NULL COMMENT 'SHA-256 dari endpoint',
  token_hash BINARY(32) NOT NULL,
  endpoint VARCHAR(1024) NOT NULL COMMENT 'Alamat push milik browser',
  p256dh VARCHAR(100) NOT NULL COMMENT 'Kunci publik browser',
  auth VARCHAR(40) NOT NULL COMMENT 'Rahasia enkripsi browser',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (endpoint_hash),
  KEY ix_push_devices_session (token_hash),
  CONSTRAINT fk_push_devices_session FOREIGN KEY (token_hash) REFERENCES sessions (token_hash) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE announcements
  ADD COLUMN notified_at DATETIME NULL COMMENT 'Kapan karyawan diberi tahu' AFTER published_at,
  ADD KEY ix_announcements_notified (notified_at, published_at);

-- Pengumuman lama tidak perlu diberitahukan lagi.
UPDATE announcements SET notified_at = UTC_TIMESTAMP()
WHERE published_at <= UTC_TIMESTAMP();
