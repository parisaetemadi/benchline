-- Benchline database (Cloudflare D1, free plan). One table per form.
CREATE TABLE IF NOT EXISTS experts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL, email TEXT NOT NULL, role TEXT, link TEXT,
  areas TEXT, years TEXT, could_speak_on TEXT,
  employer TEXT, company_ties TEXT, runs_trial TEXT, government TEXT,
  licence_body TEXT, licence_no TEXT, id_check_time TEXT,
  rate_usd INTEGER, calls_per_month TEXT,
  ip_hash TEXT
);
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL, firm TEXT NOT NULL, email TEXT NOT NULL,
  expert_type TEXT, area TEXT, timing TEXT, question TEXT NOT NULL,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS experts_ip ON experts(ip_hash, created_at);
CREATE INDEX IF NOT EXISTS requests_ip ON requests(ip_hash, created_at);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL, email TEXT NOT NULL, topic TEXT, message TEXT NOT NULL,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS messages_ip ON messages(ip_hash, created_at);
