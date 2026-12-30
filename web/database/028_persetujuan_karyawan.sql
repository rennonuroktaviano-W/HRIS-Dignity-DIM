-- Pengajuan cuti dan izin bisa dikirim ke rekan kerja pilihan pengaju,
-- misalnya saat head divisinya sedang libur.
ALTER TABLE leave_requests
  MODIFY COLUMN send_to ENUM('hr', 'head', 'employee') NOT NULL DEFAULT 'hr',
  ADD COLUMN approver_id INT UNSIGNED NULL
    COMMENT 'Karyawan yang dipilih, hanya untuk send_to employee' AFTER send_to,
  ADD CONSTRAINT fk_leave_requests_approver
    FOREIGN KEY (approver_id) REFERENCES employees (id);
