-- Jam kerja yang berlaku saat karyawan absen, supaya hitungan terlambat tidak
-- ikut berubah kalau HR mengganti jadwal kantor.
ALTER TABLE attendances
  ADD COLUMN work_start TIME NULL COMMENT 'Kosong berarti ikut jadwal perusahaan' AFTER status,
  ADD COLUMN work_end TIME NULL AFTER work_start;

UPDATE attendances a
JOIN employees e ON e.id = a.employee_id
JOIN companies c ON c.id = e.company_id
SET a.work_start = c.work_start, a.work_end = c.work_end;
