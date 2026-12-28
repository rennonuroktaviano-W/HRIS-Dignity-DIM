-- Akun yang boleh masuk ke web admin perusahaannya.
-- Nama login selalu mengikuti tabel users.
CREATE TABLE admins (
  company_id INT UNSIGNED NOT NULL,
  login_name VARCHAR(150) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (company_id, login_name),
  CONSTRAINT fk_admins_user FOREIGN KEY (company_id, login_name)
    REFERENCES users (company_id, login_name) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO admins (company_id, login_name)
SELECT company_id, login_name FROM users WHERE role IN ('hr', 'admin');

-- Pemilik Dignity. Tidak terikat ke satu perusahaan.
CREATE TABLE superadmin (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  login_name VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  failed_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  last_login_at DATETIME NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_superadmin_login (login_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
