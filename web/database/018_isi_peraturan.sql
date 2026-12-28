-- Peraturan bisa ditulis per bab dan pasal, tidak hanya diunggah sebagai PDF.
ALTER TABLE company_regulations
  ADD COLUMN number VARCHAR(50) NULL COMMENT 'Nomor dokumen' AFTER title,
  ADD COLUMN effective_on DATE NULL COMMENT 'Mulai berlaku' AFTER number,
  MODIFY file_path VARCHAR(255) NULL,
  MODIFY file_size INT UNSIGNED NULL COMMENT 'Dalam byte';

CREATE TABLE regulation_articles (
  regulation_id INT UNSIGNED NOT NULL,
  position SMALLINT UNSIGNED NOT NULL COMMENT 'Nomor pasal, urut dari 1',
  chapter SMALLINT UNSIGNED NOT NULL COMMENT 'Nomor bab, urut dari 1',
  chapter_title VARCHAR(150) NOT NULL,
  title VARCHAR(150) NOT NULL,
  body TEXT NOT NULL,
  PRIMARY KEY (regulation_id, position),
  CONSTRAINT fk_regulation_articles_regulation FOREIGN KEY (regulation_id) REFERENCES company_regulations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
