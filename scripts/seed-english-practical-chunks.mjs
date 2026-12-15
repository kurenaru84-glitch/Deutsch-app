import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PRACTICAL_CHUNKS } from "./curated-practical-phrases.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
fs.writeFileSync(
  path.join(root, "data/english-practical-chunks.json"),
  JSON.stringify(PRACTICAL_CHUNKS, null, 2) + "\n"
);
console.log("Wrote", PRACTICAL_CHUNKS.length, "-> data/english-practical-chunks.json");