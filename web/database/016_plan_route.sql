-- Rencana kunjungan menjadi plan route: catatan rencana milik karyawan sendiri.
RENAME TABLE visits TO plans;

ALTER TABLE plans DROP FOREIGN KEY fk_visits_employee;

ALTER TABLE plans
  CHANGE visit_on plan_on DATE NOT NULL,
  CHANGE client_name title VARCHAR(150) NOT NULL,
  CHANGE address place VARCHAR(300) NULL,
  CHANGE purpose note VARCHAR(2000) NULL,
  CHANGE result result VARCHAR(1000) NULL COMMENT 'Catatan setelah selesai',
  CHANGE reported_at finished_at DATETIME NULL,
  MODIFY status ENUM('planned', 'done') NOT NULL DEFAULT 'planned',
  ADD COLUMN category ENUM('visit', 'meeting', 'task', 'other') NOT NULL DEFAULT 'visit' AFTER employee_id,
  ADD COLUMN start_at TIME NULL AFTER plan_on,
  RENAME INDEX ix_visits_employee TO ix_plans_employee,
  ADD CONSTRAINT fk_plans_employee FOREIGN KEY (employee_id) REFERENCES employees (id);

ALTER TABLE attachments
  ADD COLUMN plan_id INT UNSIGNED NULL AFTER resignation_id,
  ADD CONSTRAINT fk_attachments_plan FOREIGN KEY (plan_id) REFERENCES plans (id);
