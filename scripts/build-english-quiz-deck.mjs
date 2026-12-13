/**
 * Build short quiz-only English deck from sentence data + extra patterns.
 * Sentence mode keeps full DAILY_BUSINESS_SENTENCES unchanged.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const QUIZ_MAX = 34;

/** @type {{ de: string, jp: string }[]} */
const EXTRA = [
  { de: "If I were you, …", jp: "私が君の立場だったら…" },
  { de: "If I were in your shoes, …", jp: "君の立場だったら…" },
  { de: "As long as I can, …", jp: "できる限り…" },
  { de: "As far as I know, …", jp: "私の知る限り…" },
  { de: "As far as I'm concerned, …", jp: "私としては…" },
  { de: "In terms of …, …", jp: "〜に関して言えば…" },
  { de: "When it comes to …, …", jp: "〜となると…" },
  { de: "On the other hand, …", jp: "一方で…" },
  { de: "For your reference, …", jp: "参考までに…" },
  { de: "For what it's worth, …", jp: "参考まで…" },
  { de: "Just so you know, …", jp: "念のため…" },
  { de: "Let me know if …", jp: "〜なら教えて" },
  { de: "Feel free to …", jp: "遠慮なく〜して" },
  { de: "I'd appreciate it if …", jp: "〜していただけると助かります" },
  { de: "Would you mind …?", jp: "〜していただけますか" },
  { de: "Could you please …?", jp: "〜していただけますか" },
  { de: "I was wondering if …", jp: "〜かなと思っていて" },
  { de: "I’m not sure if …", jp: "〜かどうかわからない" },
  { de: "It depends on …", jp: "〜次第だ" },
  { de: "That depends.", jp: "場合によるね" },
  { de: "It might be …", jp: "〜かもしれない" },
  { de: "It's up to you.", jp: "君次第だよ" },
  { de: "I'll keep you posted.", jp: "随時連絡するね" },
  { de: "I'll follow up.", jp: "フォローする" },
  { de: "ASAP", jp: "できるだけ早く" },
  { de: "as soon as possible", jp: "できる限り早く" },
  { de: "in advance", jp: "前もって" },
  { de: "by the end of today", jp: "今日中に" },
  { de: "by tomorrow", jp: "明日までに" },
  { de: "at your earliest convenience", jp: "ご都合のよいときに" },
];

/** jp → preferred short English (overrides auto) */
const JP_OVERRIDE = {
  "お電話ありがとうございます。ABC商事の田中です。": "Thank you for calling.",
  "〇〇について追記しました。": "I added a note about …",
  "承知しました。対応いたします。": "Noted. I'll handle it.",
  "大丈夫です。": "No problem.",
  "わかりました。": "Got it.",
  "賛成です。": "I agree.",
  "順調です。": "On track.",
  "対応します。": "I'll handle it.",
  "了解しました。": "Will do.",
  "結論から言うと…": "To cut to the chase, …",
  "私の理解では…": "As I understand it, …",
  "念のため確認ですが…": "Just to confirm, …",
  "もう一度言っていただけますか？": "Could you say that again?",
  "ご都合の良い時間はありますか？": "When works for you?",
  "引き続きよろしくお願いします。": "Thanks for your support.",
  "恐れ入りますが、もう一度ゆっくりお願いします。": "Could you speak more slowly?",
  "ここで写真を撮ってもいいですか？": "May I take photos here?",
  "この映画をもう見ましたか？": "Have you seen this movie?",
  "コンプライアンス上問題があります。": "There's a compliance issue.",
  "サクションリストに該当しません。": "Not on the sanctions list.",
  "音楽を聞きながら勉強します。": "I study with music on.",
  "お腹いっぱいで食べられない。": "I'm too full to eat more.",
  "価格は月末まで有効です。": "Price valid until month-end.",
  "荷物が重すぎて持てません。": "Too heavy to carry.",
  "荷物を車に積んだ。": "I loaded the car.",
  "改善点を教えてください。": "What can I improve?",
  "機密扱いでお願いします。": "Please keep confidential.",
  "技術担当を同席させます。": "Our tech team will join.",
  "顧客に確認電話をします。": "I'll call to confirm.",
  "仕様と異なるようです。": "Different from the spec.",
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

function normalizeDe(de) {
  return String(de ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\.{3}/g, "…");
}

function sentenceToQuiz(s) {
  if (JP_OVERRIDE[s.jp]) {
    return { de: normalizeDe(JP_OVERRIDE[s.jp]), jp: s.jp };
  }
  const chunks = s.chunks.map((c) => c.trim()).filter(Boolean);
  const full = normalizeDe(s.full || chunks.join(" "));

  if (full.length <= QUIZ_MAX) return { de: full, jp: s.jp };

  if (chunks.length >= 2 && chunks.every((c) => /\.$/.test(c)) && full.length > 22) {
    if (chunks[0].length <= QUIZ_MAX) return { de: normalizeDe(chunks[0]), jp: s.jp };
  }

  const two = normalizeDe(chunks.slice(0, 2).join(" "));
  if (two.length <= QUIZ_MAX) return { de: two, jp: s.jp };

  const one = normalizeDe(chunks[0]);
  if (one.length <= QUIZ_MAX && one.length >= 4) return { de: one, jp: s.jp };

  if (chunks.length >= 2 && /^[A-Z]/.test(chunks[1]) && chunks[1].length < 18) {
    const pair = normalizeDe(`${chunks[0]} ${chunks[1]}`);
    if (pair.length <= QUIZ_MAX) return { de: pair, jp: s.jp };
  }

  return { de: one.length <= QUIZ_MAX ? one : one.slice(0, QUIZ_MAX - 1) + "…", jp: s.jp };
}

function main() {
  const fromSentences = loadSentences().map(sentenceToQuiz);
  const all = [...fromSentences, ...EXTRA];

  const byJp = new Map();
  for (const item of all) {
    const de = normalizeDe(item.de);
    const jp = item.jp.trim();
    if (!de || !jp) continue;
    if (de.length > QUIZ_MAX + 2) continue;
    const prev = byJp.get(jp);
    if (!prev || de.length < prev.de.length) byJp.set(jp, { de, jp });
  }

  const words = [...byJp.values()].sort((a, b) => a.jp.localeCompare(b.jp, "ja"));

  const csvLines = ["英語フレーズ,日本語", ...words.map((w) => `${w.de},${w.jp}`)];
  fs.writeFileSync(path.join(root, "data/english-daily-business-quiz.csv"), csvLines.join("\n") + "\n");

  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  let js = "window.DAILY_BUSINESS_QUIZ_WORDS = [\n";
  for (const w of words) js += `  { de: "${esc(w.de)}", jp: "${esc(w.jp)}" },\n`;
  js += "];\n";
  fs.writeFileSync(path.join(root, "words-daily-business-quiz.js"), js);

  const lens = words.map((w) => w.de.length);
  const over = words.filter((w) => w.de.length > 32);
  console.log("Quiz entries:", words.length);
  console.log("max len:", Math.max(...lens), "over 32:", over.length);
  if (over.length) console.log(over.slice(0, 8).map((w) => w.de));
}

main();