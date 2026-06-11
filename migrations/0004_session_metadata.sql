-- Migration number: 0004 	 2026-06-11
-- Session metadata for the session-management UI (PRD section 8, epic 2.1A).
-- 0001 baseline has token_hash/email/role/expires_at/revoked_at only —
-- created_at, last_seen_at and user_agent are all missing.

ALTER TABLE sessions ADD COLUMN created_at TEXT;
ALTER TABLE sessions ADD COLUMN last_seen_at TEXT;
ALTER TABLE sessions ADD COLUMN user_agent TEXT;
