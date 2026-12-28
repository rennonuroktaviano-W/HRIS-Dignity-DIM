-- Tanggal bergabung karyawan lama belum tentu tercatat.
ALTER TABLE employees MODIFY joined_on DATE NULL;
