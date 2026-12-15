/**
 * Quiz deck v5: primary + optional drill pair (全文・構文・チャンク) per sentence.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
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

const OVERRIDES = {
  ...loadJson("english-quiz-paraphrase.json"),
  ...loadJson("english-quiz-multi-jp.json"),
};
const DRILLS_BY_JP = loadJson("english-quiz-drills.json");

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

function jpLexicalHint(jp) {
  const t = jp.replace(/[。]$/, "");
  const m = t.match(/^(.+?)(も|は|を|に|で|が)(.+)$/);
  if (m && m[1].length >= 2 && m[1].length <= 12) return m[1];
  if (/難しい/.test(t)) return "結論を出す";
  if (/歓迎/.test(t)) return "反対意見";
  if (/共有/.test(t)) return "共有した";
  return t.slice(0, Math.min(10, t.length));
}

function jpPatternHint(jp) {
  const t = jp.replace(/[。]$/, "");
  if (/歓迎/.test(t)) return "〜を歓迎する";
  if (/難しい/.test(t)) return "〜は難しい";
  if (/共有/.test(t)) return "チームに〜を共有";
  if (/確認/.test(t) && /回答|返信/.test(t)) return "〜してから回答する";
  if (/添付/.test(t)) return "〜を添付する";
  if (/お待ち/.test(t)) return "〜をお待ちしています";
  if (/検討/.test(t)) return "ご検討ください";
  if (/返信/.test(t)) return "ご返信";
  return "〜";
}

function startsWithClause(chunk) {
  return /^(I|We|You|They|He|She|It|Let's|I'd|I'll|I've|Please|Could|Would|Do|Does|Is|Are|Have|Has|Thank|Sorry)\b/i.test(
    chunk
  );
}

function autoDrillsFromChunks(s) {
  const c = s.chunks.map((x) => normalizeDe(x));
  if (c.length < 2) return [];

  if (c.length >= 3 && /^(It'?s|It is)\b/i.test(c[0])) {
    const head = normalizeDe(`${c[0]} ${c[1]}`);
    const tail = normalizeDe(c.slice(2).join(" ")).replace(/\.$/, "");
    if (wordCount(head) <= 6 && wordCount(tail) <= 6) {
      return [
        { de: asPattern(head), jp: jpPatternHint(s.jp) },
        { de: tail, jp: jpLexicalHint(s.jp) },
      ];
    }
  }

  if (c.length >= 3 && /^I'?ll\b/i.test(c[0])) {
    const head = normalizeDe(`${c[0]} ${c[1]}`);
    const tail = normalizeDe(c.slice(2).join(" ")).replace(/\.$/, "");
    if (wordCount(head) <= 6 && wordCount(tail) <= 6) {
      return [
        { de: asPattern(head), jp: jpPatternHint(s.jp) },
        { de: tail, jp: jpLexicalHint(s.jp) },
      ];
    }
  }

  if (c.length >= 2 && !startsWithClause(c[0]) && c.length <= 3) {
    const lex = c[0].replace(/[,.]$/, "");
    const rest = normalizeDe(c.slice(1).join(" "));
    const pat = asPattern(rest);
    if (wordCount(lex) <= 6 && wordCount(rest) <= 6) {
      return [
        { de: lex, jp: jpLexicalHint(s.jp) },
        { de: pat, jp: jpPatternHint(s.jp) },
      ];
    }
  }
  return [];
}

function buildSentenceGroup(s) {
  const primary = cardsFromSentence(s);
  if (primary.length !== 1) return primary;

  const fullCard = primary[0];
  if (wordCount(fullCard.de) < 4) return primary;

  let drills = [];
  if (DRILLS_BY_JP[s.jp]) {
    drills = validateCards(DRILLS_BY_JP[s.jp], s.jp);
  } else {
    try {
      const auto = autoDrillsFromChunks(s);
      if (auto.length === 2) drills = validateCards(auto, `${s.jp} (drill)`);
    } catch {
      drills = [];
    }
  }

  if (drills.length !== 2) return primary;

  const group = [fullCard, drills[0], drills[1]];
  const keys = new Set();
  const unique = [];
  for (const card of group) {
    const key = `${card.de}|${card.jp}`;
    if (keys.has(key)) continue;
    keys.add(key);
    unique.push(card);
  }
  return unique.length >= 3 ? unique : primary;
}

function main() {
  const sentences = loadSentences();
  const groups = [];
  const unhandled = [];

  for (const s of sentences) {
    try {
      groups.push(buildSentenceGroup(s));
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
  const csvLines = ["英語フレーズ,日本語", ...flat.map((w) => `${w.de},${w.jp}`)];
  fs.writeFileSync(path.join(root, "data/english-daily-business-quiz.csv"), csvLines.join("\n") + "\n");

  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  let js = `window.DAILY_BUSINESS_QUIZ_META = { sentencesPerLevel: ${SENTENCES_PER_LEVEL} };\n`;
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

  const triples = groups.filter((g) => g.length >= 3).length;
  console.log("Quiz cards:", flat.length, "| levels:", levels.length, "| 3-card groups:", triples);
}

main();