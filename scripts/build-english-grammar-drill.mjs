/**
 * 文法瞬発ドリル → words-english-grammar-drill.js
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GRAMMAR_DRILL_PARTS } from "./grammar-drill-content.mjs";
import { GRAMMAR_DRILL_TAG_JP } from "./grammar-drill-tag-labels.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CHUNKS_PER_LEVEL = 20;
const BUILD_ID_PATH = path.join(root, "data/hamaru-build-id.txt");
const REV = (fs.existsSync(BUILD_ID_PATH) ? fs.readFileSync(BUILD_ID_PATH, "utf8") : "grammar1").trim();

const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"');

function buildLevels(items) {
  const levels = [];
  for (let i = 0; i < items.length; i += CHUNKS_PER_LEVEL) {
    levels.push(items.slice(i, i + CHUNKS_PER_LEVEL));
  }
  return levels;
}

function grammarFields(w) {
  if (!w.tag) return "";
  let x = `, tag: "${esc(w.tag)}"`;
  const lbl = GRAMMAR_DRILL_TAG_JP[w.tag];
  if (lbl) x += `, grammarJp: "${esc(lbl)}"`;
  return x;
}

function cardLine(w) {
  return `    { de: "${esc(w.de)}", jp: "${esc(w.jp)}"${grammarFields(w)} }`;
}

let js = `window.ENGLISH_GRAMMAR_DRILL_META = { deckRevision: "${esc(REV)}", parts: ${GRAMMAR_DRILL_PARTS.length}, wordsPerLevel: ${CHUNKS_PER_LEVEL} };\n`;

for (const part of GRAMMAR_DRILL_PARTS) {
  const items = part.items.map((r) => ({ de: r.de.trim(), jp: r.jp.trim(), tag: r.tag }));
  const varName = `ENGLISH_GRAMMAR_DRILL_PART${part.id}_WORDS`;
  js += `window.${varName} = [\n`;
  for (const w of items) js += `  { de: "${esc(w.de)}", jp: "${esc(w.jp)}"${grammarFields(w)} },\n`;
  js += "];\n";
  const levels = buildLevels(items);
  js += `window.ENGLISH_GRAMMAR_DRILL_PART${part.id}_LEVELS = [\n`;
  for (const lvl of levels) {
    js += "  [\n";
    for (const w of lvl) js += cardLine(w) + ",\n";
    js += "  ],\n";
  }
  js += "];\n";
}

js += `window.ENGLISH_GRAMMAR_DRILL_PARTS = ${JSON.stringify(
  GRAMMAR_DRILL_PARTS.map((p) => ({ id: p.id, title: p.title, desc: p.desc, count: p.items.length })),
  null,
  2
)};\n`;

js += `window.GRAMMAR_DRILL_TAG_JP = ${JSON.stringify(GRAMMAR_DRILL_TAG_JP, null, 2)};\n`;

const out = path.join(root, "words-english-grammar-drill.js");
fs.writeFileSync(out, js);
const total = GRAMMAR_DRILL_PARTS.reduce((a, p) => a + p.items.length, 0);
console.log("Grammar drill:", total, "items,", GRAMMAR_DRILL_PARTS.length, "parts →", out);