-- Migration number: 0005 	 2026-06-19
-- Billing schema for Phase 4 monetization: entitlements, webhook dedupe, certificates.
-- Note: users PK is email, so user_id columns store the user's email.
-- Timestamps here are epoch milliseconds (INTEGER), not ISO strings, to match
-- the provider webhook payloads and HMAC-derived ids consumed by later tasks.

CREATE TABLE IF NOT EXISTS entitlements (
  user_id TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  product TEXT NOT NULL,
  tier TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('active','on_hold','cancelled','expired')),
  subscription_id TEXT,
  current_period_end INTEGER,
  grace_until INTEGER,
  source TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, product)
);

CREATE INDEX IF NOT EXISTS idx_entitlements_subscription ON entitlements (subscription_id);

CREATE TABLE IF NOT EXISTS billing_webhook_events (
  webhook_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  subscription_id TEXT,
  received_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  track_id TEXT NOT NULL,
  issued_at INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates (user_id);
