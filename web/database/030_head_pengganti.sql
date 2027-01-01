-- Head pengganti dipilih HR di menu Struktur. Ia memutuskan cuti dan izin
-- anggota divisi itu saat head-nya sedang tidak masuk. Boleh dari divisi lain.
ALTER TABLE divisions
  ADD COLUMN deputy_head_id INT UNSIGNED NULL
    COMMENT 'Head pengganti, selalu orang yang berbeda dari head' AFTER head_id,
  ADD CONSTRAINT fk_divisions_deputy_head
    FOREIGN KEY (deputy_head_id) REFERENCES employees (id) ON DELETE SET NULL;

-- Nilai employee dan hr tetap ada untuk pengajuan lama.
ALTER TABLE leave_requests
  MODIFY COLUMN send_to ENUM('hr', 'head', 'employee', 'deputy') NOT NULL DEFAULT 'hr';
