/**
 * Restore words-daily-business-quiz.js from a saved snapshot (default quiz951).
 * Usage: node scripts/restore-quiz-deck-snapshot.mjs [label]
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const cfg = JSON.parse(fs.readFileSync(path.join(root, "data/english-quiz-build-config.json"), "utf8"));
const label = process.argv[2] || cfg.snapshot?.label || "quiz951";
const src =
  label === "quiz951"
    ? path.join(root, cfg.snapshot?.deckJs || "data/backup/words-daily-business-quiz.quiz951.js")
    : path.join(root, `data/backup/words-daily-business-quiz.${label}.js`);

if (!fs.existsSync(src)) {
  console.error("Snapshot not found:", src);
  process.exit(1);
}
const dest = path.join(root, "words-daily-business-quiz.js");
fs.copyFileSync(src, dest);
console.log("Restored", src, "->", dest);
console.log("Tip: set data/english-quiz-build-config.json layout to legacy and bump hamaru-build-id, or deploy this file as-is.");