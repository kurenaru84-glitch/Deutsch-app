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

function loadPart1DeSet() {
  const p = path.join(root, "words-daily-business-quiz.js");
  if (!fs.existsSync(p)) return new Set();
  const j = fs.readFileSync(p, "utf8");
  const m = j.match(/DAILY_BUSINESS_QUIZ_WORDS = (\[[\s\S]*?\]);/);
  if (!m) return new Set();
  try {
    const words = Function(`"use strict"; return (${m[1]})`)();
    return new Set(words.map((w) => String(w.de).toLowerCase()));
  } catch {
    return new Set();
  }
}

function loadCurated() {
  const p = path.join(root, "data/english-practical-chunks.json");
  const rows = JSON.parse(fs.readFileSync(p, "utf8"));
  const part1 = loadPart1DeSet();
  const out = [];
  const seen = new Set();
  let skippedPart1 = 0;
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
    if (part1.has(key)) {
      skippedPart1++;
      continue;
    }
    seen.add(key);
    const core = resolveChunkCore(de, r.core);
    const card = { de, jp, core, _biz: biz };
    if (r.pattern) card.pattern = String(r.pattern).trim();
    if (r.hint) card.hint = String(r.hint).trim();
    if (r.coreJp) card.coreJp = String(r.coreJp).trim();
    out.push(card);
  }
  if (skippedPart1) console.log("Skipped overlap with Part1:", skippedPart1);
  return out;
}

function main() {
  const cards = loadCurated();
  if (cards.length < 260) {
    console.error("Need ~300 curated chunks, got", cards.length);
    process.exit(1);
  }

  const levels = buildLevels(cards, { chunksPerLevel: CHUNKS_PER_LEVEL, dailyRatio: 0.8 });
  const flat = levels.flat();

  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const extraFields = (w) => {
    let x = "";
    if (w.core) x += `, core: "${esc(w.core)}"`;
    if (w.pattern) x += `, pattern: "${esc(w.pattern)}"`;
    if (w.hint) x += `, hint: "${esc(w.hint)}"`;
    if (w.coreJp) x += `, coreJp: "${esc(w.coreJp)}"`;
    return x;
  };
  const glossPath = path.join(root, "data/core-jp-glossary.json");
  const glossRaw = fs.existsSync(glossPath)
    ? JSON.stringify(JSON.parse(fs.readFileSync(glossPath, "utf8")))
    : "{}";
  let js = `window.PRACTICAL_CHUNKS_QUIZ_META = { deckRevision: "${DECK_REVISION}", deckLayout: "story_chunks", cardCount: ${flat.length}, chunksPerLevel: ${CHUNKS_PER_LEVEL} };\n`;
  js += `window.PRACTICAL_CHUNKS_CORE_JP_GLOSSARY = ${glossRaw};\n`;
  js += "window.PRACTICAL_CHUNKS_QUIZ_WORDS = [\n";
  for (const w of flat) {
    js += `  { de: "${esc(w.de)}", jp: "${esc(w.jp)}"${extraFields(w)} },\n`;
  }
  js += "];\n";
  js += "window.PRACTICAL_CHUNKS_QUIZ_LEVELS = [\n";
  for (const lvl of levels) {
    js += "  [\n";
    for (const w of lvl) {
      js += `    { de: "${esc(w.de)}", jp: "${esc(w.jp)}"${extraFields(w)} },\n`;
    }
    js += "  ],\n";
  }
  js += "];\n";
  fs.writeFileSync(path.join(root, "words-practical-chunks-quiz.js"), js);
  console.log("Practical curated:", flat.length, "cards |", levels.length, "levels | source rows:", cards.length);
}

main();