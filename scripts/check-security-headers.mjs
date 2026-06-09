// Security headers gate (PRD section 6, epic 0.3): apps/web/public/_headers must
// keep the hardening headers. Fails CI if any required header disappears.
import { readFile } from "node:fs/promises";
import path from "node:path";

const REQUIRED = [
  "Content-Security-Policy",
  "X-Content-Type-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "Cross-Origin-Opener-Policy"
];

const file = path.resolve("apps/web/public/_headers");
const content = await readFile(file, "utf8");

const missing = REQUIRED.filter((header) => !content.includes(header));
if (missing.length > 0) {
  console.error(`Missing required security headers in _headers: ${missing.join(", ")}`);
  process.exit(1);
}

if (!/frame-ancestors\s+'none'/i.test(content)) {
  console.error("CSP must include frame-ancestors 'none'.");
  process.exit(1);
}

console.log("Security headers OK.");
