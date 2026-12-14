/**
 * Lists sentences needing manual quiz paraphrase after quality rules.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MAX = 6;

function splitChunkString(s) {
  s = s.trim();
  if (s.includes("|")) return s.split("|").map((c) => c.trim()).filter(Boolean);
  if (s.includes("/")) return s.split(/\s*\/\s*/).map((c) => c.trim()).filter(Boolean);
  return [s];
}

function wordCount(de) {
  const t = String(de ?? "")
    .replace(/---/g, "")
    .replace(/[.?!,]/g, "")
    .trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

function norm(s) {
  return String(s).trim().replace(/\s+/g, " ");
}

const multiPath = path.join(root, "data/english-quiz-multi-jp.json");
const multi = fs.existsSync(multiPath) ? JSON.parse(fs.readFileSync(multiPath, "utf8")) : {};

const lines = fs
  .readFileSync(path.join(root, "data/english-daily-business-sentences.csv"), "utf8")
  .split(/\r?\n/)
  .filter(Boolean)
  .slice(1);

const need = [];
for (const line of lines) {
  const idx = line.indexOf(",");
  const jp = line.slice(0, idx).trim();
  const chunks = splitChunkString(line.slice(idx + 1));
  if (chunks.length < 2) continue;
  if (multi[jp]) continue;
  const full = norm(chunks.join(" "));
  if (wordCount(full) <= MAX) continue;
  need.push({ jp, full, wc: wordCount(full), chunks });
}

console.log("need paraphrase:", need.length);
fs.writeFileSync(path.join(root, "data/english-quiz-need-paraphrase.json"), JSON.stringify(need, null, 2));