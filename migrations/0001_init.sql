-- Leads from the contact form, package requests, the AI chat and AI voice calls.
CREATE TABLE IF NOT EXISTS leads (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  source     TEXT NOT NULL CHECK (source IN ('contact', 'package', 'chat', 'voice')),
  status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'won', 'lost')),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL DEFAULT '',
  phone      TEXT NOT NULL DEFAULT '',
  country    TEXT NOT NULL DEFAULT '',
  service    TEXT NOT NULL DEFAULT '',
  package    TEXT NOT NULL DEFAULT '',
  message    TEXT NOT NULL DEFAULT '',
  lang       TEXT NOT NULL DEFAULT 'en',
  notes      TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS leads_status ON leads (status, id);
CREATE INDEX IF NOT EXISTS leads_source ON leads (source, id);

-- Per-IP request counters for rate limiting (rows expire on their own).
CREATE TABLE IF NOT EXISTS rate_limits (
  key        TEXT PRIMARY KEY,
  count      INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
