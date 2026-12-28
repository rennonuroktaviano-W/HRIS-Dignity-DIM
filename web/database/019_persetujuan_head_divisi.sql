-- Tujuan pengajuan cuti dan izin. Untuk head divisi, yang memutuskan adalah
-- head divisi karyawan itu saat pengajuannya dibuka.
ALTER TABLE leave_requests
  ADD COLUMN send_to ENUM('hr', 'head') NOT NULL DEFAULT 'hr' AFTER attachment_path;
