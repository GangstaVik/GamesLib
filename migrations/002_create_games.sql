-- Migration 002: Create games table
CREATE TABLE IF NOT EXISTS games (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  rawg_id INT NULL,
  rawg_slug VARCHAR(255) NULL,
  title VARCHAR(255) NOT NULL,
  rating DECIMAL(2,1) NULL,
  release_date DATE NULL,
  platform VARCHAR(100) NULL,
  cover_image VARCHAR(500) NULL,
  comment TEXT NULL,
  price DECIMAL(8,2) NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_games_user_id (user_id),
  INDEX idx_games_rawg_id (rawg_id),
  INDEX idx_games_title (title),
  INDEX idx_games_user_title (user_id, title),
  CONSTRAINT fk_games_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
