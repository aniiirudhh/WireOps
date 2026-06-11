#!/usr/bin/env node
// Phase 2 exit gate (PRD section 8): "Account deletion verifiably purges all user rows."
//
// Seeds a test user across every user-data table in the local D1 database, runs
// the SAME deletion batch SQL as apps/web/functions/api/auth/delete-account.ts
// (onRequestPost — keep the statements below in sync with that file), then
// asserts zero remaining rows for the test email and that prior audit rows are
// anonymized. Exits non-zero on any failure.
//
// Usage: node scripts/verify-deletion-purge.mjs   (run from repo root)

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EMAIL = "purge-test@example.com";
const NOW = new Date().toISOString();
const LATER = new Date(Date.now() + 3600_000).toISOString();

function d1(sql) {
  const out = execFileSync(
    "npx",
    ["wrangler", "d1", "execute", "wireops-db", "--local", "--json", "--command", sql],
    { cwd: repoRoot, encoding: "utf8" }
  );
  const parsed = JSON.parse(out);
  return parsed[0]?.results ?? [];
}

let failures = 0;
function assert(name, condition, detail) {
  if (condition) {
    console.log(`  PASS  ${name}`);
  } else {
    failures += 1;
    console.error(`  FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

console.log("== Applying local migrations ==");
execFileSync("npx", ["wrangler", "d1", "migrations", "apply", "wireops-db", "--local"], {
  cwd: repoRoot,
  stdio: "inherit"
});

console.log("\n== Seeding test user across all user-data tables ==");
d1(`DELETE FROM auth_audit_log WHERE email = '${EMAIL}' OR detail = 'purge-test-row'`);
d1(`
INSERT OR REPLACE INTO users (email, role, created_at, updated_at, last_login_at) VALUES ('${EMAIL}', 'Developer', '${NOW}', '${NOW}', '${NOW}');
INSERT INTO sessions (token_hash, email, role, expires_at) VALUES ('purge-test-token-hash', '${EMAIL}', 'Developer', '${LATER}');
INSERT INTO login_codes (email, role, code_hash, expires_at) VALUES ('${EMAIL}', 'Developer', 'purge-test-code-hash', '${LATER}');
INSERT OR REPLACE INTO xp_events (id, user_id, scenario_id, amount, source, verified, created_at) VALUES ('purge-test:1', '${EMAIL}', 'basic-deployment', 100, 'validation', 1, '${NOW}');
INSERT OR REPLACE INTO progress (user_id, scenario_id, completed, attempt_count, completed_at, updated_at) VALUES ('${EMAIL}', 'basic-deployment', 1, 1, '${NOW}', '${NOW}');
INSERT INTO auth_audit_log (event, email, ip_hash, detail, created_at) VALUES ('login_success', '${EMAIL}', 'purge-test-iphash', 'purge-test-row', '${NOW}');
INSERT INTO auth_rate_limits (key, created_at) VALUES ('email:${EMAIL}', '${NOW}');
INSERT INTO auth_rate_limits (key, created_at) VALUES ('delete-account:${EMAIL}', '${NOW}');
INSERT INTO auth_rate_limits (key, created_at) VALUES ('progress:${EMAIL}', '${NOW}');
INSERT INTO auth_rate_limits (key, created_at) VALUES ('progress-import:${EMAIL}', '${NOW}');
`);

const seeded = d1(`
SELECT
  (SELECT COUNT(*) FROM users WHERE email = '${EMAIL}') AS users,
  (SELECT COUNT(*) FROM sessions WHERE email = '${EMAIL}') AS sessions,
  (SELECT COUNT(*) FROM login_codes WHERE email = '${EMAIL}') AS login_codes,
  (SELECT COUNT(*) FROM xp_events WHERE user_id = '${EMAIL}') AS xp_events,
  (SELECT COUNT(*) FROM progress WHERE user_id = '${EMAIL}') AS progress,
  (SELECT COUNT(*) FROM auth_rate_limits WHERE key LIKE '%${EMAIL}') AS rate_limits,
  (SELECT COUNT(*) FROM auth_audit_log WHERE email = '${EMAIL}') AS audit_with_email
`)[0];
console.log("  seeded:", JSON.stringify(seeded));
assert("all tables seeded", Object.values(seeded).every((n) => Number(n) >= 1), JSON.stringify(seeded));

console.log("\n== Running deletion batch (mirrors functions/api/auth/delete-account.ts) ==");
// PRAGMA foreign_keys is ON in D1, so DELETE FROM users CASCADE-deletes
// xp_events + progress (migration 0003) — same as the Pages Function batch.
d1(`
DELETE FROM sessions WHERE email = '${EMAIL}';
DELETE FROM login_codes WHERE email = '${EMAIL}';
UPDATE auth_audit_log SET email = NULL, ip_hash = NULL, detail = 'redacted:account_deleted' WHERE email = '${EMAIL}';
DELETE FROM auth_rate_limits WHERE key IN ('email:${EMAIL}', 'delete-account:${EMAIL}', 'progress:${EMAIL}', 'progress-import:${EMAIL}');
DELETE FROM users WHERE email = '${EMAIL}';
INSERT INTO auth_audit_log (event, email, ip_hash, detail, created_at) VALUES ('account_deleted', NULL, NULL, 'email_hash:purge-test-verification', '${NOW}');
`);

console.log("\n== Verifying purge ==");
const after = d1(`
SELECT
  (SELECT COUNT(*) FROM users WHERE email = '${EMAIL}') AS users,
  (SELECT COUNT(*) FROM sessions WHERE email = '${EMAIL}') AS sessions,
  (SELECT COUNT(*) FROM login_codes WHERE email = '${EMAIL}') AS login_codes,
  (SELECT COUNT(*) FROM xp_events WHERE user_id = '${EMAIL}') AS xp_events,
  (SELECT COUNT(*) FROM progress WHERE user_id = '${EMAIL}') AS progress,
  (SELECT COUNT(*) FROM auth_rate_limits WHERE key LIKE '%${EMAIL}') AS rate_limits,
  (SELECT COUNT(*) FROM auth_audit_log WHERE email = '${EMAIL}' OR ip_hash = 'purge-test-iphash') AS audit_with_identity
`)[0];
console.log("  after-delete:", JSON.stringify(after));

for (const [table, count] of Object.entries(after)) {
  assert(`${table} rows for test user = 0`, Number(count) === 0, `found ${count}`);
}

const anonymized = d1(
  `SELECT COUNT(*) AS n FROM auth_audit_log WHERE detail = 'redacted:account_deleted' AND email IS NULL AND ip_hash IS NULL`
)[0];
assert("prior audit rows anonymized (email/ip stripped, detail redacted)", Number(anonymized.n) >= 1);

// Cleanup anonymized test rows so reruns stay deterministic.
d1(`DELETE FROM auth_audit_log WHERE detail IN ('redacted:account_deleted', 'email_hash:purge-test-verification')`);

console.log(failures === 0 ? "\nRESULT: PURGE VERIFIED — all user rows erased, audit anonymized" : `\nRESULT: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
