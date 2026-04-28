-- Initial schema for Supabase sync
-- Tables for users, sessions, xp_events, and saved_canvases

CREATE TABLE IF NOT EXISTS users (
  username TEXT PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'Developer',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  username TEXT NOT NULL REFERENCES users(username),
  role TEXT NOT NULL DEFAULT 'Developer',
  expires_at TIMESTAMPTZ NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS xp_events (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL REFERENCES users(username),
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saved_canvases (
  id TEXT NOT NULL,
  username TEXT NOT NULL REFERENCES users(username),
  name TEXT NOT NULL DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (id, username)
);

CREATE INDEX IF NOT EXISTS idx_sessions_username ON sessions(username);
CREATE INDEX IF NOT EXISTS idx_xp_events_username ON xp_events(username);
CREATE INDEX IF NOT EXISTS idx_saved_canvases_username ON saved_canvases(username);
