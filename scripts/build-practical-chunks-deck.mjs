/**
 * Part 2: Curated practical chunks (~300) — separate from auto chunk deck.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { wordCount, normalizeDe, buildLevels, CHUNKS_PER_LEVEL } from "./chunk-quiz-core.mjs";
import { resolveChunkCore } from "./chunk-core-highlight.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BUILD_ID_PATH = path.join(root, "data/hamaru-build-id.txt");
const DECK_REVISION = (
  fs.existsSync(BUILD_ID_PATH) ? fs.readFileSync(BUILD_ID_PATH, "utf8") : "chunk-p300"
).trim();

function loadCurated() {
  const p = path.join(root, "data/english-practical-chunks.json");
  const rows = JSON.parse(fs.readFileSync(p, "utf8"));
  const out = [];
  const seen = new Set();
  for (const r of rows) {
    const de = normalizeDe(r.de);
    const jp = String(r.jp).trim();
    const biz = Boolean(r.biz);
    if (!de || !jp) continue;
    if (de.includes("---")) continue;
    if (wordCount(de) < 3) continue;
    if (jp.length < 2) continue;
    const key = de.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const core = resolveChunkCore(de, r.core);
    out.push({ de, jp, core, _biz: biz });
  }
  return out;
}

function main() {
  const cards = loadCurated();
  if (cards.length < 280) {
    console.error("Need ~300 curated chunks, got", cards.length);
    process.exit(1);
  }

  const levels = buildLevels(cards, { chunksPerLevel: CHUNKS_PER_LEVEL, dailyRatio: 0.8 });
  const flat = levels.flat();

  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  let js = `window.PRACTICAL_CHUNKS_QUIZ_META = { deckRevision: "${DECK_REVISION}", deckLayout: "curated_chunks", cardCount: ${flat.length}, chunksPerLevel: ${CHUNKS_PER_LEVEL} };\n`;
  js += "window.PRACTICAL_CHUNKS_QUIZ_WORDS = [\n";
  for (const w of flat) {
    const core = w.core ? `, core: "${esc(w.core)}"` : "";
    js += `  { de: "${esc(w.de)}", jp: "${esc(w.jp)}"${core} },\n`; // core = 覚える語塊
  }
  js += "];\n";
  js += "window.PRACTICAL_CHUNKS_QUIZ_LEVELS = [\n";
  for (const lvl of levels) {
    js += "  [\n";
    for (const w of lvl) {
      const core = w.core ? `, core: "${esc(w.core)}"` : "";
      js += `    { de: "${esc(w.de)}", jp: "${esc(w.jp)}"${core} },\n`;
    }
    js += "  ],\n";
  }
  js += "];\n";
  fs.writeFileSync(path.join(root, "words-practical-chunks-quiz.js"), js);
  console.log("Practical curated:", flat.length, "cards |", levels.length, "levels | source rows:", cards.length);
}

main();