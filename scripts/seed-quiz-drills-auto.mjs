/**
 * Regenerate data/english-quiz-drills-auto.json from CSV chunks (validated).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { suggestDrillsFromSentence } from "./quiz-drill-suggest.mjs";
import { filterDrillCards } from "./quiz-drill-quality.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function loadSentences() {
  const text = fs.readFileSync(path.join(root, "data/english-daily-business-sentences.csv"), "utf8");
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const out = [];
  for (let i = 1; i < lines.length; i++) {
    const idx = lines[i].indexOf(",");
    const jp = lines[i].slice(0, idx).trim();
    const chunkStr = lines[i].slice(idx + 1).trim();
    if (!jp || !chunkStr) continue;
    const chunks = chunkStr.includes("|")
      ? chunkStr.split("|").map((c) => c.trim()).filter(Boolean)
      : chunkStr.split(/\s*\/\s*/).map((c) => c.trim()).filter(Boolean);
    if (chunks.length < 2) continue;
    out.push({ jp, chunks });
  }
  return out;
}

// Mirror build validation (keep in sync)
const MAX_WORDS = 6;
function wordCount(de) {
  const t = String(de ?? "")
    .replace(/---/g, "")
    .replace(/[.?!,]/g, "")
    .trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}
function normalizeDe(de) {
  return String(de ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\.{3}/g, "…");
}
function isFragmentJp(jp) {
  if (!jp || jp.includes("〜")) return false;
  if (/^(一方で|要するに|例えば|引き続き|下り次第|お願いします)$/.test(jp)) return false;
  if (/(たら|れば|ても|なら)$/.test(jp)) return false;
  if (jp.length >= 10) return false;
  if (/(です|ます|だ|ない|よう|たい|でしょう|ください|ましょう|そう|ある|する)$/.test(jp)) return false;
  return /^[\u3040-\u9fffぁ-んァ-ヶー0-9A-Za-z（）・]{0,8}(は|を|に|で|が|て)$/.test(jp);
}
function isWeakContinuation(de, jp) {
  if (/^(and|or|but)\s/i.test(de)) return true;
  if (/^(at|in|on)\s/i.test(de)) return true;
  if (/^the .+\s(into|to|from)\s/i.test(de)) return true;
  if (/^to\s+\w/i.test(de)) return false;
  if (/^speaking\s/i.test(de)) return false;
  if (/^that\s/i.test(de)) return false;
  if (/^after\s/i.test(de)) return false;
  if (/^(at|in|on|to)\s/i.test(de) && jp.length < 8 && !jp.includes("〜")) return true;
  return false;
}
function passesQuizQuality(cards) {
  for (let i = 0; i < cards.length; i++) {
    const { de, jp } = cards[i];
    if (/^(and|or|but)\s/i.test(de)) return false;
    if (de.includes("---") && isFragmentJp(jp)) return false;
    const prev = cards[i - 1];
    if (prev?.de.includes("---") && isWeakContinuation(de, jp)) return false;
  }
  return true;
}
function isPedagogyJpOk(de, jp) {
  const j = String(jp).trim();
  if (!j || j === "〜" || j === "---" || /^---/.test(j)) return false;
  if (/^(一方で|要するに|例えば|引き続き|下り次第|明日晴れたら|子供の頃)$/.test(j)) return true;
  if (j.length < 3 && !j.includes("〜")) return false;
  if (de.includes("---") && j.length < 3 && !j.includes("〜")) return false;
  return true;
}
function validateDrillCards(cards) {
  const out = [];
  for (const c of cards) {
    const de = normalizeDe(c.de);
    const jp = String(c.jp).trim();
    if (!de || !jp) continue;
    if (!isPedagogyJpOk(de, jp)) return null;
    const wc = wordCount(de);
    if (wc > MAX_WORDS && !de.includes("---")) return null;
    out.push({ de, jp });
  }
  if (!out.length) return null;
  if (out.length === 2 && !passesQuizQuality(out)) return null;
  return out;
}

const manual = JSON.parse(fs.readFileSync(path.join(root, "data/english-quiz-drills.json"), "utf8"));
const sentences = loadSentences();
const out = {};
const missed = [];

sentences.forEach((s, si) => {
  if (manual[s.jp]) return;
  const levelNum = Math.floor(si / 20) + 1;
  const sug = suggestDrillsFromSentence(s);
  if (!sug) {
    missed.push(s.jp);
    return;
  }
  const ok = validateDrillCards(sug);
  if (!ok) {
    missed.push(s.jp);
    return;
  }
  const picked = filterDrillCards(ok, levelNum, 1);
  if (!picked.length) {
    missed.push(s.jp);
    return;
  }
  out[s.jp] = picked;
});

fs.writeFileSync(path.join(root, "data/english-quiz-drills-auto.json"), JSON.stringify(out, null, 2) + "\n");
console.log("auto drills:", Object.keys(out).length, "| missed:", missed.length);
if (missed.length) {
  fs.writeFileSync(path.join(root, "data/english-quiz-drills-missed.json"), JSON.stringify(missed, null, 2) + "\n");
}