-- Rancangan awal database hris_v2 (MariaDB 10.5 atau lebih baru).
-- Jalankan sekali pada database yang masih kosong.
--
-- Aturan data:
-- * Kolom DATETIME disimpan dalam UTC. Kolom DATE mengikuti zona waktu perusahaan.
-- * Password dan token hanya disimpan dalam bentuk hash.
-- * Selfie dan lampiran disimpan sebagai file. Database hanya menyimpan lokasinya.

SET NAMES utf8mb4;

CREATE TABLE companies (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(20) NOT NULL COMMENT 'Kode perusahaan saat login',
  name VARCHAR(150) NOT NULL,
  timezone VARCHAR(40) NOT NULL DEFAULT 'Asia/Jakarta',
  work_start TIME NOT NULL DEFAULT '08:00:00',
  work_end TIME NOT NULL DEFAULT '17:00:00',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_companies_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE offices (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  radius_m SMALLINT UNSIGNED NOT NULL DEFAULT 100 COMMENT 'Jarak absen paling jauh dalam meter',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_offices_name (company_id, name),
  CONSTRAINT fk_offices_company FOREIGN KEY (company_id) REFERENCES companies (id),
  CONSTRAINT ck_offices_latitude CHECK (latitude BETWEEN -90 AND 90),
  CONSTRAINT ck_offices_longitude CHECK (longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE employees (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  office_id INT UNSIGNED NULL,
  manager_id INT UNSIGNED NULL,
  employee_number VARCHAR(30) NOT NULL COMMENT 'NIK karyawan, bukan NIK KTP',
  name VARCHAR(150) NOT NULL,
  position VARCHAR(100) NOT NULL,
  division VARCHAR(100) NOT NULL,
  joined_on DATE NOT NULL,
  can_work_outside BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Izin HR untuk absen luar kantor',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_employees_number (company_id, employee_number),
  CONSTRAINT fk_employees_company FOREIGN KEY (company_id) REFERENCES companies (id),
  CONSTRAINT fk_employees_office FOREIGN KEY (office_id) REFERENCES offices (id),
  CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  employee_id INT UNSIGNED NULL COMMENT 'Kosong untuk akun admin yang bukan karyawan',
  login_name VARCHAR(150) NOT NULL COMMENT 'Nama saat login, unik per perusahaan',
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('employee', 'hr', 'admin') NOT NULL DEFAULT 'employee',
  failed_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  password_changed_at DATETIME NULL,
  last_login_at DATETIME NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_login (company_id, login_name),
  UNIQUE KEY uq_users_employee (employee_id),
  CONSTRAINT fk_users_company FOREIGN KEY (company_id) REFERENCES companies (id),
  CONSTRAINT fk_users_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessions (
  token_hash BINARY(32) NOT NULL COMMENT 'SHA-256 dari token login',
  user_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (token_hash),
  KEY ix_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Satu baris per karyawan per hari kerja.
CREATE TABLE attendances (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  work_date DATE NOT NULL,
  status ENUM('present', 'late') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_attendances_day (employee_id, work_date),
  KEY ix_attendances_date (work_date),
  CONSTRAINT fk_attendances_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bukti absen masuk dan pulang.
CREATE TABLE attendance_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attendance_id BIGINT UNSIGNED NOT NULL,
  type ENUM('in', 'out') NOT NULL,
  taken_at DATETIME NOT NULL COMMENT 'Waktu selfie dari perangkat',
  received_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()) COMMENT 'Waktu diterima server',
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  accuracy_m DECIMAL(8,1) UNSIGNED NOT NULL,
  office_id INT UNSIGNED NULL,
  distance_m INT UNSIGNED NULL COMMENT 'Jarak ke kantor, dihitung server',
  photo_path VARCHAR(255) NOT NULL,
  outside_type ENUM('field', 'home') NULL COMMENT 'Kosong kalau absen di kantor',
  outside_place VARCHAR(150) NULL,
  outside_note VARCHAR(500) NULL,
  review_status ENUM('not_needed', 'pending', 'approved', 'rejected') NOT NULL DEFAULT 'not_needed',
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  review_note VARCHAR(500) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_attendance_logs_type (attendance_id, type),
  KEY ix_attendance_logs_review (review_status),
  CONSTRAINT fk_attendance_logs_attendance FOREIGN KEY (attendance_id) REFERENCES attendances (id),
  CONSTRAINT fk_attendance_logs_office FOREIGN KEY (office_id) REFERENCES offices (id),
  CONSTRAINT fk_attendance_logs_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id),
  CONSTRAINT ck_attendance_logs_outside CHECK (
    (outside_type IS NULL AND review_status = 'not_needed')
    OR (outside_type IS NOT NULL AND outside_note IS NOT NULL AND review_status <> 'not_needed')
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Jatah cuti per tahun. Sisa cuti dihitung dari pengajuan, tidak disimpan.
CREATE TABLE leave_quotas (
  employee_id INT UNSIGNED NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  days TINYINT UNSIGNED NOT NULL DEFAULT 12,
  PRIMARY KEY (employee_id, year),
  CONSTRAINT fk_leave_quotas_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE leave_requests (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  type ENUM('annual', 'permit', 'sick') NOT NULL,
  start_on DATE NOT NULL,
  end_on DATE NOT NULL,
  days TINYINT UNSIGNED NOT NULL COMMENT 'Jumlah hari kerja, dihitung server',
  reason VARCHAR(500) NOT NULL,
  attachment_path VARCHAR(255) NULL,
  status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  review_note VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_leave_requests_employee (employee_id, start_on),
  KEY ix_leave_requests_status (status),
  CONSTRAINT fk_leave_requests_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
  CONSTRAINT fk_leave_requests_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id),
  CONSTRAINT ck_leave_requests_dates CHECK (end_on >= start_on),
  CONSTRAINT ck_leave_requests_days CHECK (days > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE announcements (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  sender VARCHAR(100) NOT NULL COMMENT 'Contoh: HR atau Manajemen',
  title VARCHAR(150) NOT NULL,
  summary VARCHAR(300) NOT NULL,
  body TEXT NOT NULL,
  published_at DATETIME NULL COMMENT 'Kosong berarti masih draf',
  created_by INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_announcements_published (company_id, published_at),
  CONSTRAINT fk_announcements_company FOREIGN KEY (company_id) REFERENCES companies (id),
  CONSTRAINT fk_announcements_author FOREIGN KEY (created_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE announcement_reads (
  announcement_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  read_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (announcement_id, user_id),
  CONSTRAINT fk_announcement_reads_announcement FOREIGN KEY (announcement_id) REFERENCES announcements (id) ON DELETE CASCADE,
  CONSTRAINT fk_announcement_reads_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE holidays (
  company_id INT UNSIGNED NOT NULL,
  holiday_on DATE NOT NULL,
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (company_id, holiday_on),
  CONSTRAINT fk_holidays_company FOREIGN KEY (company_id) REFERENCES companies (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
