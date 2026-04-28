import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const categoriesDir = path.resolve("packages/scenarios/src/categories");
const entries = await readdir(categoriesDir);
const categoryFiles = entries.filter((entry) => entry.endsWith(".ts") && entry !== "index.ts");

const ids = new Map();
let scenarioCount = 0;

for (const file of categoryFiles) {
  const fullPath = path.join(categoriesDir, file);
  const source = await readFile(fullPath, "utf8");
  const matches = source.matchAll(/id:\s*"([^"]+)"/g);

  for (const match of matches) {
    const id = match[1];
    scenarioCount += 1;
    ids.set(id, (ids.get(id) ?? 0) + 1);
  }
}

const duplicates = [...ids.entries()].filter(([, count]) => count > 1);

console.log(`Validated ${scenarioCount} scenario id entries across ${categoryFiles.length} category files.`);

if (duplicates.length > 0) {
  console.error("Duplicate scenario ids found:");
  for (const [id, count] of duplicates) {
    console.error(`- ${id} (${count})`);
  }
  process.exit(1);
}

console.log("No duplicate scenario ids detected.");
