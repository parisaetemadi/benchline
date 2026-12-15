-- Assaycall database (Cloudflare D1, free plan). One table per form.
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

-- Growth layer (grow.js).
-- Possible experts found in public sources. Nothing is sent from the site; the owner reviews them.
-- found_at + source_url are the proof of where each address was published (Canada's anti-spam law).
CREATE TABLE IF NOT EXISTS prospects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  found_at TEXT NOT NULL,
  name TEXT NOT NULL, email TEXT, affiliation TEXT, area TEXT,
  source TEXT NOT NULL, source_id TEXT NOT NULL, source_url TEXT NOT NULL, evidence TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  UNIQUE(name, source_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS prospects_email ON prospects(email) WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS prospects_area ON prospects(area, found_at);
-- Cached copies of ClinicalTrials.gov answers and PubMed paging.
CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, body TEXT NOT NULL, fetched_at INTEGER NOT NULL);
