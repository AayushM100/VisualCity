# Visualcity — MySQL Database Schema

Target engine: **MySQL 8.x** (`utf8mb4_unicode_ci`).

```sql
CREATE DATABASE IF NOT EXISTS visualcity
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE visualcity;

-- 1. Topics reference table (11 syllabus folders)
CREATE TABLE topics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(80) NOT NULL,
  sort_order INT NOT NULL,
  is_current_focus BOOLEAN DEFAULT FALSE
);

-- 2. Saved Dry Runs (main revision vault)
CREATE TABLE dry_runs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  platform_ref VARCHAR(120) NULL,
  topic_slug VARCHAR(64) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
  language ENUM('cpp', 'python', 'javascript') NOT NULL,
  engine ENUM('deterministic', 'ai_beta') NOT NULL DEFAULT 'deterministic',
  source_code MEDIUMTEXT NOT NULL,
  input_payload JSON NOT NULL,
  trace_bundle JSON NOT NULL,          -- Complete TraceBundle (frames, algorithm, pseudocode, flowchart)
  key_insight TEXT NULL,
  common_mistakes JSON NULL,           -- string[] checklist
  time_complexity VARCHAR(32) NULL,
  space_complexity VARCHAR(32) NULL,
  last_revised_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (topic_slug) REFERENCES topics(slug) ON UPDATE CASCADE,
  INDEX idx_topic_slug (topic_slug),
  INDEX idx_language (language),
  INDEX idx_updated_at (updated_at DESC),
  INDEX idx_last_revised (last_revised_at ASC)
);

-- 3. Bookmarked step notes (decoupled from heavy trace_bundle JSON)
CREATE TABLE step_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dry_run_id INT NOT NULL,
  step_index INT NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (dry_run_id) REFERENCES dry_runs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_dry_run_step (dry_run_id, step_index)
);

-- Seed the 11 syllabus topics
INSERT INTO topics (slug, name, sort_order, is_current_focus) VALUES
  ('sorting', 'Sorting', 1, FALSE),
  ('arrays', 'Arrays', 2, FALSE),
  ('hashing', 'Hashing', 3, FALSE),
  ('binary-search', 'Binary Search', 4, FALSE),
  ('strings', 'Strings (Basic and Medium)', 5, FALSE),
  ('recursion', 'Recursion', 6, FALSE),
  ('linked-list', 'Linked List', 7, FALSE),
  ('bit-manipulation', 'Bit Manipulation', 8, FALSE),
  ('greedy', 'Greedy Algorithms', 9, FALSE),
  ('sliding-window-two-pointer', 'Sliding Window / 2 Pointer', 10, FALSE),
  ('stack-queues', 'Stack / Queues', 11, TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name), is_current_focus = VALUES(is_current_focus);
```

## Query Performance Rules
- **NEVER** run `SELECT *` or select `trace_bundle` on `GET /api/dry-runs` (list view). Return metadata columns only.
- Fetch `trace_bundle` exclusively on `GET /api/dry-runs/:id`.