-- Pitch In schema (D1 / SQLite)
-- - sheets: one sign-up sheet; admin_hash = SHA-256 of the organizer's secret link key
-- - slots: rows people sign up for (a time, a shift or an item), with capacity
-- - signups: one person on one slot; status 'in' or 'waitlist'; edit_token lets them change it without an account

CREATE TABLE IF NOT EXISTS sheets (
  id TEXT PRIMARY KEY,
  admin_hash TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  organizer_name TEXT NOT NULL DEFAULT '',
  organizer_email TEXT NOT NULL DEFAULT '',
  accent TEXT NOT NULL DEFAULT 'violet',
  waitlist INTEGER NOT NULL DEFAULT 1,
  locked INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS slots (
  id TEXT PRIMARY KEY,
  sheet_id TEXT NOT NULL REFERENCES sheets(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  label TEXT NOT NULL,
  starts_at TEXT NOT NULL DEFAULT '',
  ends_at TEXT NOT NULL DEFAULT '',
  capacity INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS slots_sheet ON slots(sheet_id, position);

CREATE TABLE IF NOT EXISTS signups (
  id TEXT PRIMARY KEY,
  slot_id TEXT NOT NULL REFERENCES slots(id) ON DELETE CASCADE,
  sheet_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'in',
  edit_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS signups_slot ON signups(slot_id, status, created_at);
CREATE INDEX IF NOT EXISTS signups_sheet ON signups(sheet_id);
