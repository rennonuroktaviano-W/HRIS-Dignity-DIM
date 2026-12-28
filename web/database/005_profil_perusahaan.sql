-- Profil perusahaan yang diisi HR di menu Kantor.
ALTER TABLE companies
  ADD COLUMN industry VARCHAR(100) NULL COMMENT 'Bidang usaha' AFTER name,
  ADD COLUMN tax_id VARCHAR(16) NULL COMMENT 'NPWP, angka saja' AFTER industry,
  ADD COLUMN phone VARCHAR(30) NULL AFTER tax_id,
  ADD COLUMN email VARCHAR(150) NULL AFTER phone,
  ADD COLUMN website VARCHAR(200) NULL AFTER email,
  ADD COLUMN address VARCHAR(500) NULL AFTER website,
  ADD COLUMN logo_path VARCHAR(255) NULL AFTER address;
