-- Sesi pemilik Dignity, terpisah dari sesi karyawan dan HR.
CREATE TABLE superadmin_sessions (
  token_hash BINARY(32) NOT NULL COMMENT 'SHA-256 dari token login',
  superadmin_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (token_hash),
  KEY ix_superadmin_sessions_expires (expires_at),
  CONSTRAINT fk_superadmin_sessions_owner FOREIGN KEY (superadmin_id) REFERENCES superadmin (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
