-- Migration number: 0002 	 2026-06-10
-- Structured auth audit log (PRD section 6, epic 0.3).

CREATE TABLE IF NOT EXISTS auth_audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event TEXT NOT NULL,
  email TEXT,
  ip_hash TEXT,
  detail TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_audit_log_email ON auth_audit_log (email, created_at);
CREATE INDEX IF NOT EXISTS idx_auth_audit_log_event ON auth_audit_log (event, created_at);
