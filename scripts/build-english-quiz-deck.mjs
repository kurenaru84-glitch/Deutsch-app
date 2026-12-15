/**
 * Quiz deck v5: primary + optional drill pair (全文・構文・チャンク) per sentence.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { suggestDrillsFromSentence } from "./quiz-drill-suggest.mjs";
import { filterDrillCards, isAcceptableDrillCard, B2_QUIZ_LEVEL } from "./quiz-drill-quality.mjs";
import { pickB1FullCard, buildB2ChunkGroup, dedupeCards } from "./quiz-build-layout.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BUILD_ID_PATH = path.join(root, "data/hamaru-build-id.txt");
const DECK_REVISION = (
  fs.existsSync(BUILD_ID_PATH) ? fs.readFileSync(BUILD_ID_PATH, "utf8") : "quiz950"
).trim();
const MAX_WORDS = 6;
const SENTENCES_PER_LEVEL = 20;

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

/** paraphrase wins over multi when both define the same sentence */
const OVERRIDES = {
  ...loadJson("english-quiz-multi-jp.json"),
  ...loadJson("english-quiz-paraphrase.json"),
};
const DRILLS_MANUAL = loadJson("english-quiz-drills.json");
const DRILLS_AUTO = loadJson("english-quiz-drills-auto.json");
const DRILLS_BY_JP = { ...DRILLS_AUTO, ...DRILLS_MANUAL };
const BUILD_CFG = {
  layout: "legacy",
  b2FirstLevel: B2_QUIZ_LEVEL,
  b2MaxChunksPerSentence: 2,
  ...loadJson("english-quiz-build-config.json"),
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

function asPattern(de) {
  const d = normalizeDe(de).replace(/\.$/, "").replace(/\?$/, "");
  if (d.includes("---")) return normalizeDe(de);
  const suffix = de.includes("?") ? " ---" + "?" : " ---";
  return d + suffix;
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

function validateOneCard(de, jp, sourceJp) {
  if (!de || !jp) return null;
  if (/答え・内容|（中）|（続き）/.test(jp)) {
    throw new Error(`Placeholder JP for [${sourceJp}]: ${jp}`);
  }
  if (!isPedagogyJpOk(de, jp)) {
    throw new Error(`Weak JP for [${sourceJp}]: ${de} :: ${jp}`);
  }
  const wc = wordCount(de);
  if (wc > MAX_WORDS && !de.includes("---")) {
    throw new Error(`Too long (${wc}w) for [${sourceJp}]: ${de}`);
  }
  return { de, jp };
}

function validateCards(cards, sourceJp) {
  const out = [];
  for (const c of cards) {
    const row = validateOneCard(normalizeDe(c.de), String(c.jp).trim(), sourceJp);
    if (row) out.push(row);
  }
  if (!out.length) throw new Error(`No cards: ${sourceJp}`);
  if (!passesQuizQuality(out)) {
    throw new Error(`Low quality split for [${sourceJp}]`);
  }
  return out;
}

function validateDrillCards(cards, sourceJp) {
  const out = [];
  for (const c of cards) {
    const row = validateOneCard(normalizeDe(c.de), String(c.jp).trim(), sourceJp);
    if (row) out.push(row);
  }
  if (!out.length) throw new Error(`No drill cards: ${sourceJp}`);
  if (out.length === 2 && !passesQuizQuality(out)) {
    throw new Error(`Low quality drill for [${sourceJp}]`);
  }
  return out;
}

function cardsFromSentence(s) {
  if (OVERRIDES[s.jp]) return validateCards(OVERRIDES[s.jp], s.jp);

  const full = normalizeDe(s.full || s.chunks.join(" "));
  if (wordCount(full) <= MAX_WORDS) return validateCards([{ de: full, jp: s.jp }], s.jp);

  throw new Error(`No override for long sentence: ${s.jp}`);
}

function isPedagogyJpOk(de, jp) {
  const j = String(jp).trim();
  if (!j || j === "〜" || j === "---" || /^---/.test(j)) return false;
  if (/^(一方で|要するに|例えば|引き続き|下り次第|明日晴れたら|子供の頃)$/.test(j)) return true;
  if (j.length < 3 && !j.includes("〜")) return false;
  if (de.includes("---") && j.length < 3 && !j.includes("〜")) return false;
  return true;
}

function filterPrimaryCards(cards, levelNum) {
  if (levelNum >= B2_QUIZ_LEVEL || cards.length <= 1) return cards;
  const kept = cards.filter((c) => isAcceptableDrillCard(c.de, c.jp, levelNum));
  if (!kept.length) {
    return [cards.reduce((a, b) => (wordCount(a.de) >= wordCount(b.de) ? a : b))];
  }
  if (kept.length === 1) return kept;
  return kept;
}

function buildSentenceGroupLegacy(s, levelNum) {
  let primary = cardsFromSentence(s);
  if (primary.length > 1) primary = filterPrimaryCards(primary, levelNum);
  if (primary.length !== 1) return primary;

  const fullCard = primary[0];
  if (wordCount(fullCard.de) < 3) return primary;

  let drills = [];
  const drillSource = DRILLS_BY_JP[s.jp] || suggestDrillsFromSentence(s);
  if (drillSource) {
    try {
      drills = validateDrillCards(drillSource, s.jp);
    } catch {
      drills = [];
    }
  }

  drills = filterDrillCards(drills, levelNum, 1);
  if (!drills.length) return primary;

  const group = dedupeCards([fullCard, ...drills]);
  return group.length >= 2 ? group : primary;
}

function buildSentenceGroupCefr(s, levelNum) {
  const primary = cardsFromSentence(s);
  if (levelNum < BUILD_CFG.b2FirstLevel) {
    return pickB1FullCard(primary, s, wordCount, normalizeDe);
  }
  return buildB2ChunkGroup({
    s,
    levelNum,
    primary,
    overrides: OVERRIDES,
    drillsByJp: DRILLS_BY_JP,
    validateCards,
    validateDrillCards,
    validateOneCard,
    normalizeDe,
    wordCount,
    b2MaxChunks: BUILD_CFG.b2MaxChunksPerSentence ?? 2,
  });
}

function buildSentenceGroup(s, levelNum) {
  if (BUILD_CFG.layout === "cefr_split") return buildSentenceGroupCefr(s, levelNum);
  return buildSentenceGroupLegacy(s, levelNum);
}

function main() {
  const sentences = loadSentences();
  const groups = [];
  const unhandled = [];

  for (let si = 0; si < sentences.length; si++) {
    const s = sentences[si];
    const levelNum = Math.floor(si / SENTENCES_PER_LEVEL) + 1;
    try {
      groups.push(buildSentenceGroup(s, levelNum));
    } catch (e) {
      unhandled.push({ jp: s.jp, err: e.message, chunks: s.chunks });
    }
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

  const levels = [];
  for (let i = 0; i < groups.length; i += SENTENCES_PER_LEVEL) {
    const slice = groups.slice(i, i + SENTENCES_PER_LEVEL).flat();
    levels.push(slice);
  }
  if (levels.length) {
    for (const p of STANDALONE_PATTERNS) {
      levels[levels.length - 1].push({ de: normalizeDe(p.de), jp: p.jp });
    }
  }

  const flat = levels.flat();
  const csvCell = (s) => {
    const t = String(s);
    if (/[",\n\r]/.test(t)) return `"${t.replace(/"/g, '""')}"`;
    return t;
  };
  const csvLines = ["英語フレーズ,日本語", ...flat.map((w) => `${csvCell(w.de)},${csvCell(w.jp)}`)];
  fs.writeFileSync(path.join(root, "data/english-daily-business-quiz.csv"), csvLines.join("\n") + "\n");

  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const layout = BUILD_CFG.layout || "legacy";
  let js = `window.DAILY_BUSINESS_QUIZ_META = { sentencesPerLevel: ${SENTENCES_PER_LEVEL}, deckRevision: "${DECK_REVISION}", deckLayout: "${layout}", b2FirstLevel: ${BUILD_CFG.b2FirstLevel ?? B2_QUIZ_LEVEL} };\n`;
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

  const withDrill = groups.filter((g) => g.length >= 2).length;
  console.log(
    "Quiz cards:",
    flat.length,
    "| levels:",
    levels.length,
    "| layout:",
    layout,
    "| multi-card sentences:",
    withDrill
  );
}

main();