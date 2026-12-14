/**
 * Quiz deck v3: ≤6 words, EN/JP aligned, pattern + chunk splits.
 * Order follows sentence CSV. No truncation. No 五十音 sort.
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

/** Exact multi-card sets (quality fixes) */
const MULTI_BY_JP = JSON.parse(
  fs.readFileSync(path.join(root, "data/english-quiz-multi-jp.json"), "utf8")
);

/** Pattern-line JP when auto-split would be 「〜…」 */
const PATTERN_JP_BY_SOURCE = {
  "よろしくお願いします。": "これからよろしく",
  "確認お願いします。": "〜をご確認ください",
  "議題を確認したいです。": "〜を確認したい",
  "前回の続きから始めましょう。": "〜から再開しよう",
  "対応遅れてすみません。": "返信が遅れて",
  "落ち着いて深呼吸して。": "落ち着いて",
  "それは良い案だと思います。": "〜だと思います",
  "二人とも来ると思います。": "〜が来ると思います",
  "どちらの案も良いと思います。": "どちらの案も〜",
  "毎日30分歩いています。": "毎日〜",
  "賛成する人挙手してください。": "賛成なら",
  "举手表决しましょう。": "〜で表決しよう",
  "お忙しいところ恐れ入ります。": "お忙しいところ",
  "社内MTGのため折り返します。": "社内会議後に",
  "折り返しご連絡させていただきます。": "折り返し〜",
  "少しお待ちいただけますか。確認します。": "少々お待ちください",
  "引き続きよいお取引を。": "引き続き〜",
  "来年、大学を卒業する予定です。": "〜する予定です",
  "もう少し安くなりませんか？": "もう少し〜",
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

function splitJpTwoParts(jp) {
  const parts = jp.split(/、/);
  if (parts.length >= 2) {
    return [parts[0].replace(/[。]?$/, ""), parts.slice(1).join("、").replace(/[。？?]?$/, "")];
  }
  const mQ = jp.match(/^(.+?)([はをにでが])([ぁ-んァ-ヶー一-龠].*)[？?。]?$/);
  if (mQ) return [mQ[1] + mQ[2], mQ[3]];
  const m = jp.match(/^(.+?[はをにで])(.+)$/);
  if (m) return [m[1].replace(/[。]?$/, ""), m[2].replace(/[？?。]?$/, "")];
  return ["〜…", jp.replace(/[。？?]?$/, "")];
}

function patternJp(jp, jp0) {
  if (jp0 !== "〜…" && jp0 !== "答え・内容") return jp0;
  return PATTERN_JP_BY_SOURCE[jp] ?? jp0;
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
  return out;
}

function mergeChunks(chunks) {
  const c = chunks.map((x) => normalizeDe(x));
  const segs = [];
  let buf = [];
  for (const part of c) {
    buf.push(part);
    const text = buf.join(" ");
    if (wordCount(text) <= MAX_WORDS && (part.endsWith(".") || part.endsWith("?") || buf.length === c.length)) {
      segs.push(text);
      buf = [];
    }
  }
  if (buf.length) {
    const tail = buf.join(" ");
    if (segs.length && wordCount(tail) <= 3) segs[segs.length - 1] = `${segs[segs.length - 1]} ${tail}`;
    else segs.push(tail);
  }
  return segs;
}

function cardsFromChunks(jp, chunks) {
  const c = chunks.map((x) => normalizeDe(x));
  const full = c.join(" ");
  if (wordCount(full) <= MAX_WORDS) return [{ de: full, jp }];

  let [jp0, jp1] = splitJpTwoParts(jp);
  jp0 = patternJp(jp, jp0);

  if (c.length === 2 && wordCount(c[0]) <= MAX_WORDS && wordCount(c[1]) <= MAX_WORDS) {
    return [
      { de: asPattern(c[0]), jp: jp0 },
      { de: c[1], jp: jp1 },
    ];
  }

  if (c.length === 3) {
    const pairs = [
      [c[0], `${c[1]} ${c[2]}`],
      [`${c[0]} ${c[1]}`, c[2]],
    ];
    for (const [a, b] of pairs) {
      if (wordCount(a) <= MAX_WORDS && wordCount(b) <= MAX_WORDS) {
        return [
          { de: asPattern(a), jp: jp0 },
          { de: b, jp: jp1 },
        ];
      }
    }
    if (c.every((x) => wordCount(x) <= MAX_WORDS)) {
      return [
        { de: asPattern(c[0]), jp: jp0 },
        { de: `${c[1]} ${c[2]}`, jp: jp1 },
      ];
    }
  }

  if (c.length >= 4) {
    const pairs = [
      [`${c[0]} ${c[1]}`, `${c[2]} ${c[3]}`],
      [`${c[0]}`, `${c[1]} ${c[2]} ${c[3]}`],
      [`${c[0]} ${c[1]} ${c[2]}`, `${c[3]}`],
    ];
    for (const [a, b] of pairs) {
      if (wordCount(a) <= MAX_WORDS && wordCount(b) <= MAX_WORDS) {
        return [
          { de: asPattern(a), jp: jp0 },
          { de: b, jp: jp1 },
        ];
      }
    }
  }

  const segs = mergeChunks(chunks);
  if (segs.length === 2 && segs.every((s) => wordCount(s) <= MAX_WORDS)) {
    return [
      { de: asPattern(segs[0]), jp: jp0 },
      { de: segs[1], jp: jp1 },
    ];
  }

  throw new Error(`Cannot split: ${jp} :: ${full}`);
}

function cardsFromSentence(s) {
  if (MULTI_BY_JP[s.jp]) return validateCards(MULTI_BY_JP[s.jp], s.jp);

  const full = normalizeDe(s.full || s.chunks.join(" "));
  if (wordCount(full) <= MAX_WORDS) return [{ de: full, jp: s.jp }];

  return validateCards(cardsFromChunks(s.jp, s.chunks), s.jp);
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
    unhandled.slice(0, 15).forEach((u) => console.error(u.jp, u.err));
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