/**
 * English chunk quiz (v6): 3+ word practical phrases only.
 * Full sentences → 文章モード / スーパー記憶 (sentences-daily-business.js).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  splitChunkString,
  extractChunkCards,
  isBusinessSentence,
  buildLevels,
  CHUNKS_PER_LEVEL,
  normalizeDe,
} from "./chunk-quiz-core.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BUILD_ID_PATH = path.join(root, "data/hamaru-build-id.txt");
const DECK_REVISION = (
  fs.existsSync(BUILD_ID_PATH) ? fs.readFileSync(BUILD_ID_PATH, "utf8") : "chunk-v1"
).trim();

const BUILD_CFG = JSON.parse(
  fs.readFileSync(path.join(root, "data/english-quiz-build-config.json"), "utf8")
);

const OVERRIDES = JSON.parse(
  fs.readFileSync(path.join(root, "data/english-chunk-quiz-overrides.json"), "utf8")
);

function loadSentences() {
  const text = fs.readFileSync(path.join(root, "data/english-daily-business-sentences.csv"), "utf8");
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const out = [];
  for (let i = 1; i < lines.length; i++) {
    const idx = lines[i].indexOf(",");
    const jp = lines[i].slice(0, idx).trim();
    const chunkStr = lines[i].slice(idx + 1).trim();
    if (!jp || !chunkStr) continue;
    const chunks = splitChunkString(chunkStr);
    if (chunks.length < 1) continue;
    const full = normalizeDe(chunks.join(" "));
    out.push({ jp, chunks, full });
  }
  return out;
}

function main() {
  const sentences = loadSentences();
  const allCards = [];
  let skipped = 0;

  for (let si = 0; si < sentences.length; si++) {
    const s = sentences[si];
    const cards = extractChunkCards(s, OVERRIDES);
    if (!cards.length) {
      skipped++;
      continue;
    }
    const biz = isBusinessSentence(s, si, sentences.length);
    for (const c of cards) {
      allCards.push({ de: c.de, jp: c.jp, _biz: biz });
    }
  }

  const levels = buildLevels(allCards, {
    chunksPerLevel: BUILD_CFG.chunksPerLevel ?? CHUNKS_PER_LEVEL,
    dailyRatio: BUILD_CFG.dailyRatio ?? 0.8,
  });

  const flat = levels.flat();
  const csvCell = (s) => {
    const t = String(s);
    if (/[",\n\r]/.test(t)) return `"${t.replace(/"/g, '""')}"`;
    return t;
  };
  const csvLines = ["英語フレーズ,日本語", ...flat.map((w) => `${csvCell(w.de)},${csvCell(w.jp)}`)];
  fs.writeFileSync(path.join(root, "data/english-daily-business-quiz.csv"), csvLines.join("\n") + "\n");

  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const layout = BUILD_CFG.layout || "chunk_only";
  let js = `window.DAILY_BUSINESS_QUIZ_META = { deckRevision: "${DECK_REVISION}", deckLayout: "${layout}", chunksPerLevel: ${BUILD_CFG.chunksPerLevel ?? CHUNKS_PER_LEVEL}, minChunkWords: 3, cardCount: ${flat.length} };\n`;
  js += "window.DAILY_BUSINESS_QUIZ_WORDS = [\n";
  for (const w of flat) js += `  { de: "${esc(w.de)}", jp: "${esc(w.jp)}" },\n`;
  js += "];\n";
  js += "window.DAILY_BUSINESS_QUIZ_LEVELS = [\n";
  for (const lvl of levels) {
    js += "  [\n";
    for (const w of lvl) js += `    { de: "${esc(w.de)}", jp: "${esc(w.jp)}" },\n`;
    js += "  ],\n";
  }
  js += "];\n";
  fs.writeFileSync(path.join(root, "words-daily-business-quiz.js"), js);

  console.log(
    "Chunk quiz:",
    flat.length,
    "cards |",
    levels.length,
    "levels | skipped sentences:",
    skipped,
    "| daily/biz pools:",
    allCards.filter((c) => !c._biz).length,
    "/",
    allCards.filter((c) => c._biz).length
  );
}

main();