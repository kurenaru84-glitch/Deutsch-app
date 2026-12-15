/**
 * Part2 データ源: data/story-chunks.json（物語ベース厳選）
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "data/story-chunks.json");
const out = path.join(root, "data/english-practical-chunks.json");

const chunks = JSON.parse(fs.readFileSync(src, "utf8"));
fs.writeFileSync(out, JSON.stringify(chunks, null, 2) + "\n");
console.log("Wrote", chunks.length, "-> data/english-practical-chunks.json (from story-chunks.json)");