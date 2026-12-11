-- OJTI Refresher (ATC 333) exercises site: database schema (Cloudflare D1 / SQLite)
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,              -- course number, e.g. ATC 333-01
  title TEXT NOT NULL,
  start_date TEXT NOT NULL,        -- YYYY-MM-DD
  end_date TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS trainees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL REFERENCES courses(id),
  name TEXT NOT NULL,
  staff_no TEXT NOT NULL,          -- employee / trainee ID used to sign in
  unit TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (course_id, staff_no)
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  trainee_id INTEGER NOT NULL REFERENCES trainees(id),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS answers (
  trainee_id INTEGER NOT NULL REFERENCES trainees(id),
  ex TEXT NOT NULL,
  item INTEGER NOT NULL,
  first_answer TEXT, first_correct INTEGER,
  answer TEXT, correct INTEGER,
  attempts INTEGER NOT NULL DEFAULT 1,
  first_at TEXT, updated_at TEXT,
  PRIMARY KEY (trainee_id, ex, item)
);
CREATE INDEX IF NOT EXISTS idx_trainees_course ON trainees(course_id);
