-- Warna aplikasi yang dipilih untuk setiap perusahaan.
ALTER TABLE companies
  ADD COLUMN theme ENUM('daun', 'laut', 'bata', 'anggur', 'arang') NOT NULL DEFAULT 'daun' COMMENT 'Warna aplikasi karyawan dan web admin' AFTER logo_path;
