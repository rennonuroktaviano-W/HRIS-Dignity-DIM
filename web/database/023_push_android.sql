-- Aplikasi Android menerima notifikasi lewat Firebase. Perangkatnya hanya punya
-- ID instalasi, tanpa kunci enkripsi seperti browser.
ALTER TABLE push_devices
  ADD COLUMN kind ENUM('web', 'android') NOT NULL DEFAULT 'web' AFTER token_hash,
  MODIFY endpoint VARCHAR(1024) NOT NULL COMMENT 'Alamat push browser atau ID instalasi Firebase',
  MODIFY p256dh VARCHAR(100) NULL COMMENT 'Kunci publik browser',
  MODIFY auth VARCHAR(40) NULL COMMENT 'Rahasia enkripsi browser';
