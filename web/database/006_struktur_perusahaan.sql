-- Daftar departemen, divisi, dan jabatan yang diatur HR di menu Struktur.
-- Jabatan dan divisi karyawan tetap disimpan sebagai nama di `employees`.
CREATE TABLE departments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_departments_name (company_id, name),
  CONSTRAINT fk_departments_company FOREIGN KEY (company_id) REFERENCES companies (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE divisions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  department_id INT UNSIGNED NULL,
  head_id INT UNSIGNED NULL COMMENT 'Head divisi. Satu orang hanya memimpin satu divisi',
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_divisions_name (company_id, name),
  UNIQUE KEY uq_divisions_head (head_id),
  CONSTRAINT fk_divisions_company FOREIGN KEY (company_id) REFERENCES companies (id),
  CONSTRAINT fk_divisions_department FOREIGN KEY (department_id) REFERENCES departments (id) ON DELETE SET NULL,
  CONSTRAINT fk_divisions_head FOREIGN KEY (head_id) REFERENCES employees (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE positions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_positions_name (company_id, name),
  CONSTRAINT fk_positions_company FOREIGN KEY (company_id) REFERENCES companies (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Nama yang sudah dipakai karyawan langsung masuk daftar.
INSERT IGNORE INTO divisions (company_id, name)
SELECT DISTINCT company_id, division FROM employees WHERE division <> 'Belum diatur';

INSERT IGNORE INTO positions (company_id, name)
SELECT DISTINCT company_id, position FROM employees;
