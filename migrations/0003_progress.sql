-- Migration number: 0003 	 2026-06-11
-- Server-authoritative progress: XP ledger + per-scenario progress (PRD section 8, epic 2.2).
-- Note: users PK is email, so user_id columns store the user's email.

CREATE TABLE IF NOT EXISTS xp_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  scenario_id TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK(amount >= 0),
  source TEXT NOT NULL DEFAULT 'validation',
  verified INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_xp_events_user ON xp_events (user_id);

CREATE TABLE IF NOT EXISTS progress (
  user_id TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  scenario_id TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, scenario_id)
);

-- One-time guest XP import flag (0 = not yet imported).
ALTER TABLE users ADD COLUMN guest_import_done INTEGER NOT NULL DEFAULT 0;
