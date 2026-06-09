// Bundle budget gate (PRD section 6, epic 0.1): the JS loaded on first paint
// (scripts + modulepreloads referenced from index.html) must stay under budget.
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import path from "node:path";

const BUDGET_BYTES = 350 * 1024; // 350 KB gzip
const distDir = path.resolve("apps/web/dist");

const html = await readFile(path.join(distDir, "index.html"), "utf8");
const refs = new Set(
  [...html.matchAll(/(?:src|href)="(\/[^"]+\.js)"/g)].map((match) => match[1])
);

if (refs.size === 0) {
  console.error("No JS references found in dist/index.html — build first.");
  process.exit(1);
}

let total = 0;
const rows = [];
for (const ref of refs) {
  const file = path.join(distDir, ref.replace(/^\//, ""));
  const gz = gzipSync(await readFile(file)).length;
  total += gz;
  rows.push(`${(gz / 1024).toFixed(1).padStart(8)} KB gz  ${ref}`);
}

console.log(rows.sort().join("\n"));
console.log(`\nInitial JS total: ${(total / 1024).toFixed(1)} KB gzip (budget ${BUDGET_BYTES / 1024} KB)`);

if (total > BUDGET_BYTES) {
  console.error("Bundle budget exceeded.");
  process.exit(1);
}
console.log("Bundle budget OK.");
