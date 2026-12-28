-- Language LearnHub schema. Safe to re-run: every statement is IF NOT EXISTS.
-- Course content lives in src/content; only user data is stored here.
-- Every progress table is keyed by language_code, so new languages need no migration.

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  active_language VARCHAR(10) NOT NULL DEFAULT 'ar',
  daily_goal SMALLINT UNSIGNED NOT NULL DEFAULT 20,
  timezone VARCHAR(64) NOT NULL DEFAULT 'UTC',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_hash),
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id INT UNSIGNED NOT NULL,
  language_code VARCHAR(10) NOT NULL,
  lesson_id VARCHAR(80) NOT NULL,
  completions INT UNSIGNED NOT NULL DEFAULT 1,
  best_accuracy TINYINT UNSIGNED NOT NULL,
  first_completed_at DATETIME NOT NULL,
  last_completed_at DATETIME NOT NULL,
  PRIMARY KEY (user_id, language_code, lesson_id),
  CONSTRAINT fk_lesson_progress_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Spaced repetition: one row per letter, word or phrase the user has met.
CREATE TABLE IF NOT EXISTS item_memory (
  user_id INT UNSIGNED NOT NULL,
  language_code VARCHAR(10) NOT NULL,
  item_id VARCHAR(80) NOT NULL,
  box TINYINT UNSIGNED NOT NULL DEFAULT 0,
  due_at DATETIME NOT NULL,
  correct_count INT UNSIGNED NOT NULL DEFAULT 0,
  wrong_count INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, language_code, item_id),
  KEY idx_item_memory_due (user_id, language_code, due_at),
  CONSTRAINT fk_item_memory_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- activity_date is the learner's own calendar day, so streaks follow their time zone.
CREATE TABLE IF NOT EXISTS daily_activity (
  user_id INT UNSIGNED NOT NULL,
  language_code VARCHAR(10) NOT NULL,
  activity_date DATE NOT NULL,
  xp INT UNSIGNED NOT NULL DEFAULT 0,
  lessons INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, language_code, activity_date),
  KEY idx_daily_activity_date (activity_date),
  CONSTRAINT fk_daily_activity_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
