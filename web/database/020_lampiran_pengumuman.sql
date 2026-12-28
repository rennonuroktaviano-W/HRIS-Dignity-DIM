-- Pengumuman bisa disertai foto atau PDF dari HR.
ALTER TABLE attachments
  MODIFY employee_id INT UNSIGNED NOT NULL COMMENT 'Karyawan pemilik tiket atau pengajuannya, atau HR yang menulis pengumumannya',
  ADD COLUMN announcement_id INT UNSIGNED NULL AFTER performance_report_id,
  ADD CONSTRAINT fk_attachments_announcement FOREIGN KEY (announcement_id) REFERENCES announcements (id);
