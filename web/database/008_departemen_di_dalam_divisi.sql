-- Susunan baru: BOD, divisi, departemen, lalu anggota.
-- `divisions.department_id` dari susunan lama tidak dipakai lagi.
ALTER TABLE departments
  ADD COLUMN division_id INT UNSIGNED NULL AFTER company_id,
  ADD CONSTRAINT fk_departments_division FOREIGN KEY (division_id) REFERENCES divisions (id) ON DELETE SET NULL;

ALTER TABLE employees
  ADD COLUMN department_id INT UNSIGNED NULL AFTER division,
  ADD CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments (id) ON DELETE SET NULL;

ALTER TABLE positions
  ADD COLUMN board_level TINYINT UNSIGNED NULL COMMENT '1 CEO, 2 Direktur, kosong berarti bukan BOD';

-- Pasangan departemen dan divisi yang sudah dibuat HR tetap dipertahankan.
UPDATE departments p SET p.division_id = (
  SELECT MIN(d.id) FROM divisions d WHERE d.department_id = p.id
);

UPDATE employees e
JOIN divisions d ON d.company_id = e.company_id AND d.name = e.division
JOIN departments p ON p.id = d.department_id AND p.division_id = d.id
SET e.department_id = p.id
WHERE d.head_id IS NULL OR d.head_id <> e.id;

UPDATE positions SET board_level = CASE
  WHEN name REGEXP '^(ceo|owner|pemilik|direktur utama|presiden direktur|president director)( |/|$)' THEN 1
  WHEN name REGEXP '^(direktur|director|coo|cfo|cto|cmo)( |/|$)' THEN 2
END;
