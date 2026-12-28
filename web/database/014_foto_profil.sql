-- Foto profil karyawan: 'avatar/nama' atau lokasi file foto. Kosong berarti wajah bawaan.
ALTER TABLE employees
  ADD COLUMN picture VARCHAR(120) NULL COMMENT 'Foto profil, avatar/nama atau lokasi file' AFTER name;
