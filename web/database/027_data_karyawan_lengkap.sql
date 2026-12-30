-- Data karyawan lengkap mengikuti kolom Excel HR.
-- Dipisah dari `employees` karena isinya pribadi dan hanya untuk HR.
-- Umur, lama kerja, sisa hari kontrak, serta bulan dan tahun tidak disimpan
-- karena dihitung dari tanggalnya.

-- Satu baris per karyawan. Kolom kosong berarti belum diisi HR.
CREATE TABLE employee_profiles (
  employee_id INT UNSIGNED NOT NULL,

  entity VARCHAR(50) NULL COMMENT 'Kolom CPY di Excel, misalnya DIM',
  document_in VARCHAR(30) NULL COMMENT 'Nomor dokumen masuk',
  document_out VARCHAR(30) NULL COMMENT 'Nomor dokumen keluar',
  sub_team VARCHAR(100) NULL,
  grade_code VARCHAR(30) NULL,
  grade_name VARCHAR(50) NULL COMMENT 'Misalnya Staff atau Manager',
  rank_group VARCHAR(30) NULL COMMENT 'Golongan',
  employment_status ENUM('permanent', 'contract', 'probation', 'freelance') NULL,
  integrity_pact_on DATE NULL COMMENT 'Tanggal pakta integritas',

  birth_place VARCHAR(60) NULL,
  born_on DATE NULL,
  gender ENUM('male', 'female') NULL,
  religion ENUM('islam', 'protestant', 'catholic', 'hindu', 'buddhist', 'confucian', 'other') NULL,
  marital_status ENUM('single', 'married', 'divorced', 'widowed') NULL,
  children TINYINT UNSIGNED NULL,
  tax_status VARCHAR(5) NULL COMMENT 'PTKP, misalnya TK-0 atau K-1',
  blood_type ENUM('A', 'B', 'AB', 'O') NULL,
  national_id VARCHAR(16) NULL COMMENT 'NIK KTP, angka saja',
  family_card VARCHAR(16) NULL COMMENT 'Nomor KK, angka saja',
  tax_id VARCHAR(16) NULL COMMENT 'NPWP, angka saja',
  license_a VARCHAR(20) NULL COMMENT 'SIM A, angka saja',
  license_c VARCHAR(20) NULL COMMENT 'SIM C, angka saja',

  work_phone VARCHAR(20) NULL,
  phone VARCHAR(20) NULL,
  other_phone VARCHAR(20) NULL,
  personal_email VARCHAR(150) NULL,
  work_email VARCHAR(150) NULL,

  education_level ENUM('sd', 'smp', 'sma', 'd3', 's1', 's2', 's3') NULL COMMENT 'Pendidikan terakhir',

  bank_name VARCHAR(50) NULL,
  bank_branch VARCHAR(100) NULL,
  bank_account VARCHAR(30) NULL,
  bank_holder VARCHAR(150) NULL COMMENT 'Atas nama',
  bpjs_employment VARCHAR(20) NULL COMMENT 'Nomor kartu BPJS Ketenagakerjaan',
  bpjs_health VARCHAR(20) NULL COMMENT 'Nomor kartu BPJS Kesehatan',
  clinic_name VARCHAR(100) NULL COMMENT 'Faskes tingkat 1',
  clinic_code VARCHAR(20) NULL,

  updated_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (employee_id),
  CONSTRAINT fk_employee_profiles_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE employee_addresses (
  employee_id INT UNSIGNED NOT NULL,
  kind ENUM('ktp', 'domicile') NOT NULL,
  street VARCHAR(200) NULL,
  rt_rw VARCHAR(20) NULL,
  village VARCHAR(60) NULL COMMENT 'Kelurahan',
  district VARCHAR(60) NULL COMMENT 'Kecamatan',
  city VARCHAR(60) NULL,
  province VARCHAR(60) NULL,
  postal_code VARCHAR(5) NULL,
  PRIMARY KEY (employee_id, kind),
  CONSTRAINT fk_employee_addresses_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE employee_families (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  relation VARCHAR(50) NOT NULL COMMENT 'Misalnya istri atau orang tua',
  phone VARCHAR(20) NULL,
  PRIMARY KEY (id),
  KEY ix_employee_families_employee (employee_id, id),
  CONSTRAINT fk_employee_families_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE employee_educations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  level ENUM('sma', 'd3', 's1', 's2', 's3') NOT NULL COMMENT 'sma termasuk SMK',
  school VARCHAR(150) NOT NULL,
  major VARCHAR(100) NULL,
  score DECIMAL(5,2) UNSIGNED NULL COMMENT 'IPK, atau nilai rata-rata untuk SMA',
  graduated_year SMALLINT UNSIGNED NULL,
  PRIMARY KEY (id),
  KEY ix_employee_educations_employee (employee_id, level),
  CONSTRAINT fk_employee_educations_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Riwayat probation, kontrak, dan pengangkatan tetap beserta haknya.
-- Addendum memakai baris sendiri yang menunjuk ke kontraknya.
CREATE TABLE employee_contracts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  addendum_of INT UNSIGNED NULL,
  type ENUM('probation', 'contract', 'permanent', 'freelance') NOT NULL,
  sequence TINYINT UNSIGNED NULL COMMENT 'Kontrak ke berapa',
  letter_number VARCHAR(60) NULL COMMENT 'Nomor SK atau surat kontrak',
  start_on DATE NULL COMMENT 'Kosong kalau tanggalnya belum diketahui HR',
  end_on DATE NULL COMMENT 'Kosong untuk karyawan tetap',
  salary INT UNSIGNED NULL COMMENT 'Rupiah per bulan',
  daily_allowance INT UNSIGNED NULL COMMENT 'Makan dan transport, rupiah per hari',
  health_cover VARCHAR(50) NULL COMMENT 'BPJS Kesehatan, misalnya Kelas 1',
  employment_cover VARCHAR(50) NULL COMMENT 'Program BPJS Ketenagakerjaan',
  outpatient_limit INT UNSIGNED NULL COMMENT 'Rawat jalan, rupiah',
  accident_cover VARCHAR(100) NULL COMMENT 'Asuransi kecelakaan diri',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_employee_contracts_employee (employee_id, start_on),
  KEY ix_employee_contracts_end (end_on),
  CONSTRAINT fk_employee_contracts_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
  CONSTRAINT fk_employee_contracts_addendum FOREIGN KEY (addendum_of) REFERENCES employee_contracts (id) ON DELETE CASCADE,
  CONSTRAINT ck_employee_contracts_dates CHECK (end_on >= start_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE employee_increments (
  employee_id INT UNSIGNED NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  amount INT UNSIGNED NOT NULL COMMENT 'Rupiah',
  PRIMARY KEY (employee_id, year),
  CONSTRAINT fk_employee_increments_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Aset yang dipegang terus oleh karyawan. Pinjaman sementara ada di `facility_loans`.
CREATE TABLE employee_assets (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  kind ENUM('laptop', 'phone', 'other') NOT NULL,
  name VARCHAR(100) NULL COMMENT 'Nama barang untuk jenis other',
  asset_number VARCHAR(60) NULL,
  letter_number VARCHAR(60) NULL COMMENT 'Surat penggunaan aset',
  PRIMARY KEY (id),
  KEY ix_employee_assets_employee (employee_id, id),
  CONSTRAINT fk_employee_assets_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catatan HR saat karyawan keluar. Pengajuan dari aplikasi tetap di `resignations`.
CREATE TABLE employee_exits (
  employee_id INT UNSIGNED NOT NULL,
  reason ENUM('resign', 'contract_ended', 'dismissed', 'other') NULL,
  letter_on DATE NULL COMMENT 'Tanggal surat resign',
  last_day DATE NULL,
  effective_on DATE NULL,
  company_letter_on DATE NULL COMMENT 'Tanggal surat balasan perusahaan',
  has_confidentiality BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Surat kerahasiaan data',
  has_handover BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Serah terima pekerjaan',
  has_clearance BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Exit clearance',
  has_interview BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Exit interview',
  PRIMARY KEY (employee_id),
  CONSTRAINT fk_employee_exits_employee FOREIGN KEY (employee_id) REFERENCES employees (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
