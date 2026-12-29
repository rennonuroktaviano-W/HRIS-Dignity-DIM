-- Garis koordinasi di menu Struktur: ke siapa hasil kerja juga dilaporkan.
-- Setiap ujungnya satu orang atau satu divisi. Atasan tetap di employees.manager_id.
CREATE TABLE coordinations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id INT UNSIGNED NOT NULL,
  from_employee_id INT UNSIGNED NULL,
  from_division_id INT UNSIGNED NULL,
  to_employee_id INT UNSIGNED NULL,
  to_division_id INT UNSIGNED NULL,
  note VARCHAR(60) NULL COMMENT 'Urusannya, misalnya biaya server',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  CONSTRAINT fk_coordinations_company FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE,
  CONSTRAINT fk_coordinations_from_employee FOREIGN KEY (from_employee_id) REFERENCES employees (id) ON DELETE CASCADE,
  CONSTRAINT fk_coordinations_from_division FOREIGN KEY (from_division_id) REFERENCES divisions (id) ON DELETE CASCADE,
  CONSTRAINT fk_coordinations_to_employee FOREIGN KEY (to_employee_id) REFERENCES employees (id) ON DELETE CASCADE,
  CONSTRAINT fk_coordinations_to_division FOREIGN KEY (to_division_id) REFERENCES divisions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
