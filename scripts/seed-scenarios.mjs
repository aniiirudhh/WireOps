import { readdir } from "node:fs/promises";
import path from "node:path";

const categoriesDir = path.resolve("packages/scenarios/src/categories");
const entries = await readdir(categoriesDir);
const categoryFiles = entries.filter((entry) => entry.endsWith(".ts") && entry !== "index.ts");

console.log("Scenario seed stub");
console.log(`Found ${categoryFiles.length} category files in packages/scenarios/src/categories`);
for (const file of categoryFiles) {
  console.log(`- ${file}`);
}
console.log("Future direction: replace this stub with Supabase/Firebase or content-source seeding.");
