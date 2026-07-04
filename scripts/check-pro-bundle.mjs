// Pro-content bundle-leak gate (PRD section 10, epic 4.2 / Task 4.6): paid
// scenario DEFINITIONS live only in apps/web/functions/content/* (compiled into
// the Pages Functions worker) and must never appear in the public client
// bundle, or the pro tier is fiction. Locked-card metadata (id, title,
// description in packages/scenarios/src/proIndex.ts) IS allowed client-side,
// so any literal that also appears there is excluded from the marker set.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const CONTENT_DIR = path.resolve("apps/web/functions/content");
const ALLOWED_META = path.resolve("packages/scenarios/src/proIndex.ts");
const DIST_DIR = path.resolve("apps/web/dist");
const MIN_MARKER_LENGTH = 25;

function stringLiterals(source) {
  // Double-/single-quoted literals and template chunks without ${}. Newlines are
  // excluded from every character class: allowing them lets one stray quote
  // create a giant multi-line pseudo-literal that swallows the real markers.
  const out = new Set();
  for (const match of source.matchAll(
    /"([^"\\\n]{25,})"|'([^'\\\n]{25,})'|`([^`$\\\n]{25,})`/g
  )) {
    const value = (match[1] ?? match[2] ?? match[3]).trim();
    if (value.length >= MIN_MARKER_LENGTH) out.add(value);
  }
  return out;
}

const contentFiles = (await readdir(CONTENT_DIR)).filter(
  (name) => name.endsWith(".ts") && name !== "index.ts"
);
if (contentFiles.length === 0) {
  console.error(`No pro definition files found in ${CONTENT_DIR} — nothing to gate.`);
  process.exit(1);
}

const allowed = stringLiterals(await readFile(ALLOWED_META, "utf8"));

const markers = new Map(); // marker -> source file
for (const name of contentFiles) {
  const source = await readFile(path.join(CONTENT_DIR, name), "utf8");
  for (const literal of stringLiterals(source)) {
    if (!allowed.has(literal)) markers.set(literal, name);
  }
}
if (markers.size === 0) {
  console.error("No definition-only markers extracted — pro content too thin to gate.");
  process.exit(1);
}

async function jsFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await jsFiles(full)));
    else if (entry.name.endsWith(".js")) files.push(full);
  }
  return files;
}

const bundles = await jsFiles(DIST_DIR);
if (bundles.length === 0) {
  console.error(`No JS files under ${DIST_DIR} — run pnpm build first.`);
  process.exit(1);
}

const leaks = [];
for (const file of bundles) {
  const js = await readFile(file, "utf8");
  for (const [marker, source] of markers) {
    if (js.includes(marker)) {
      leaks.push({ file: path.relative(DIST_DIR, file), source, marker });
    }
  }
}

if (leaks.length > 0) {
  console.error("FAIL: pro scenario definition content leaked into the client bundle:");
  for (const leak of leaks) {
    console.error(`  ${leak.file} contains "${leak.marker.slice(0, 60)}" (from ${leak.source})`);
  }
  process.exit(1);
}

console.log(
  `PASS: ${markers.size} definition markers from ${contentFiles.length} pro file(s) absent from ${bundles.length} client bundle file(s).`
);
