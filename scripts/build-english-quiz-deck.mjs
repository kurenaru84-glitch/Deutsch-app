/**
 * Quiz deck v4: ≤6 words, EN/JP aligned, no broken auto-splits.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MAX_WORDS = 6;

/** @type {{ de: string, jp: string }[]} */
const STANDALONE_PATTERNS = [
  { de: "If I were you, ---", jp: "私が君の立場だったら…" },
  { de: "Feel free to ---", jp: "遠慮なく〜して" },
  { de: "I'd appreciate it if ---", jp: "〜していただけると助かります" },
  { de: "Could you please ---?", jp: "〜していただけますか" },
  { de: "Let me know if ---", jp: "〜なら教えて" },
  { de: "As long as I can, ---", jp: "できる限り…" },
  { de: "As far as I know, ---", jp: "私の知る限り…" },
  { de: "Just to confirm, ---", jp: "念のため確認ですが…" },
  { de: "On the other hand, ---", jp: "一方で…" },
  { de: "It depends on ---", jp: "〜次第だ" },
  { de: "as soon as possible", jp: "できる限り早く（ASAP）" },
  { de: "in advance", jp: "前もって" },
];

function loadJson(name) {
  const p = path.join(root, "data", name);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {};
}

const OVERRIDES = {
  ...loadJson("english-quiz-paraphrase.json"),
  ...loadJson("english-quiz-multi-jp.json"),
};

function splitChunkString(s) {
  s = s.trim();
  if (s.includes("|")) return s.split("|").map((c) => c.trim()).filter(Boolean);
  if (s.includes("/")) return s.split(/\s*\/\s*/).map((c) => c.trim()).filter(Boolean);
  return [s];
}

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
    if (chunks.length < 2) continue;
    out.push({ jp, chunks, full: chunks.join(" ") });
  }
  return out;
}

function wordCount(de) {
  const t = String(de ?? "")
    .replace(/---/g, "")
    .replace(/…/g, "")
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

function validateCards(cards, sourceJp) {
  const out = [];
  for (const c of cards) {
    const de = normalizeDe(c.de);
    const jp = String(c.jp).trim();
    if (!de || !jp) continue;
    if (/答え・内容|（中）|（続き）/.test(jp)) {
      throw new Error(`Placeholder JP for [${sourceJp}]: ${jp}`);
    }
    const wc = wordCount(de);
    if (wc > MAX_WORDS && !de.includes("---")) {
      throw new Error(`Too long (${wc}w) for [${sourceJp}]: ${de}`);
    }
    out.push({ de, jp });
  }
  if (!out.length) throw new Error(`No cards: ${sourceJp}`);
  if (!passesQuizQuality(out)) {
    throw new Error(`Low quality split for [${sourceJp}]`);
  }
  return out;
}

function cardsFromSentence(s) {
  if (OVERRIDES[s.jp]) return validateCards(OVERRIDES[s.jp], s.jp);

  const full = normalizeDe(s.full || s.chunks.join(" "));
  if (wordCount(full) <= MAX_WORDS) return validateCards([{ de: full, jp: s.jp }], s.jp);

  throw new Error(`No override for long sentence: ${s.jp}`);
}

function main() {
  const sentences = loadSentences();
  const words = [];
  const unhandled = [];

  for (const s of sentences) {
    try {
      words.push(...cardsFromSentence(s));
    } catch (e) {
      unhandled.push({ jp: s.jp, err: e.message, chunks: s.chunks });
    }
  }

  for (const p of STANDALONE_PATTERNS) {
    words.push({ de: normalizeDe(p.de), jp: p.jp });
  }

  const seen = new Set();
  const deduped = [];
  for (const c of words) {
    const key = `${c.de}|${c.jp}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(c);
  }

  if (unhandled.length) {
    fs.writeFileSync(
      path.join(root, "data/english-quiz-unhandled.json"),
      JSON.stringify(unhandled, null, 2)
    );
    console.error("UNHANDLED:", unhandled.length, "-> data/english-quiz-unhandled.json");
    unhandled.slice(0, 20).forEach((u) => console.error(u.jp, u.err));
    process.exit(1);
  }

  const csvLines = ["英語フレーズ,日本語", ...deduped.map((w) => `${w.de},${w.jp}`)];
  fs.writeFileSync(path.join(root, "data/english-daily-business-quiz.csv"), csvLines.join("\n") + "\n");

  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  let js = "window.DAILY_BUSINESS_QUIZ_WORDS = [\n";
  for (const w of deduped) js += `  { de: "${esc(w.de)}", jp: "${esc(w.jp)}" },\n`;
  js += "];\n";
  fs.writeFileSync(path.join(root, "words-daily-business-quiz.js"), js);
  console.log("Quiz cards:", deduped.length);
}

main();