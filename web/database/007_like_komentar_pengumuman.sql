-- Like dan komentar di pengumuman. HR mengaturnya per pengumuman.
-- Pengumuman lama tetap tanpa like dan komentar sampai HR menyalakannya.
ALTER TABLE announcements
  ADD COLUMN allow_likes BOOLEAN NOT NULL DEFAULT FALSE AFTER body,
  ADD COLUMN allow_comments BOOLEAN NOT NULL DEFAULT FALSE AFTER allow_likes;

CREATE TABLE announcement_likes (
  announcement_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  liked_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (announcement_id, user_id),
  CONSTRAINT fk_announcement_likes_announcement FOREIGN KEY (announcement_id) REFERENCES announcements (id) ON DELETE CASCADE,
  CONSTRAINT fk_announcement_likes_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE announcement_comments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  announcement_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  body VARCHAR(500) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (id),
  KEY ix_announcement_comments_latest (announcement_id, id),
  KEY ix_announcement_comments_user (user_id, created_at),
  CONSTRAINT fk_announcement_comments_announcement FOREIGN KEY (announcement_id) REFERENCES announcements (id) ON DELETE CASCADE,
  CONSTRAINT fk_announcement_comments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
