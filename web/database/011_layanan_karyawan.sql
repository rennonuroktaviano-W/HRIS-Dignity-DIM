-- Tiket HR, klaim medical, slip gaji, rencana kunjungan, dan target kinerja.
CREATE TABLE tickets (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  category ENUM('payroll', 'attendance', 'benefit', 'document', 'complaint', 'other') NOT NULL,
  subject VARCHAR(150) NOT NULL,
  status ENUM('open', 'answered', 'closed') NOT NULL DEFAULT 'open' COMMENT 'open berarti menunggu jawaban HR',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  updated_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_tickets_employee (employee_id, updated_at),
  KEY ix_tickets_status (status),
  CONSTRAINT fk_tickets_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ticket_messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ticket_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  is_hr TINYINT(1) NOT NULL COMMENT 'Ditulis dari web admin',
  body VARCHAR(2000) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_ticket_messages_ticket (ticket_id, id),
  CONSTRAINT fk_ticket_messages_ticket FOREIGN KEY (ticket_id) REFERENCES tickets (id),
  CONSTRAINT fk_ticket_messages_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE medical_claims (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  type ENUM('outpatient', 'inpatient', 'medicine', 'dental', 'glasses', 'maternity', 'other') NOT NULL,
  treated_on DATE NOT NULL,
  amount INT UNSIGNED NOT NULL COMMENT 'Rupiah',
  description VARCHAR(500) NOT NULL,
  receipt_path VARCHAR(255) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
  approved_amount INT UNSIGNED NULL COMMENT 'Rupiah',
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  review_note VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_medical_claims_employee (employee_id, created_at),
  KEY ix_medical_claims_status (status),
  CONSTRAINT fk_medical_claims_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
  CONSTRAINT fk_medical_claims_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE payslips (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  period CHAR(7) NOT NULL COMMENT 'Bulan gaji, YYYY-MM',
  file_path VARCHAR(255) NOT NULL,
  file_size INT UNSIGNED NOT NULL COMMENT 'Dalam byte',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  UNIQUE KEY uq_payslips_period (employee_id, period),
  CONSTRAINT fk_payslips_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE visits (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  visit_on DATE NOT NULL,
  client_name VARCHAR(150) NOT NULL,
  address VARCHAR(300) NOT NULL,
  purpose VARCHAR(300) NOT NULL,
  status ENUM('planned', 'done', 'cancelled') NOT NULL DEFAULT 'planned',
  result VARCHAR(1000) NULL COMMENT 'Hasil kunjungan atau alasan batal',
  reported_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_visits_employee (employee_id, visit_on),
  CONSTRAINT fk_visits_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE performance_targets (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  period CHAR(7) NOT NULL COMMENT 'YYYY-MM',
  name VARCHAR(100) NOT NULL,
  unit VARCHAR(30) NOT NULL,
  target BIGINT UNSIGNED NOT NULL,
  actual BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_performance_targets_name (employee_id, period, name),
  CONSTRAINT fk_performance_targets_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
