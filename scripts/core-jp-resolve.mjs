/**
 * コア部分だけの短い日本語（全文訳は使わない）
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { minimalCoreJp } from "./generate-core-jp-glossary.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function wordCount(s) {
  return String(s).trim().split(/\s+/).filter(Boolean).length;
}

function polishJpFragment(jp) {
  return String(jp ?? "")
    .replace(/[。?？!！]/g, "")
    .replace(
      /^(私は|彼は|彼女は|私たちは|皆さんは|同僚が|上司は|電車は|会議は|火曜は|水曜は|木曜は|金曜は|土曜は|日曜は|月曜は|それは|ここは)/,
      ""
    )
    .replace(/(してください|ください|いただけますか|もらえますか|ありがとうございます|したいです|しています|です|だ|だった|ね|よ)$/u, "")
    .trim();
}

/** 全文訳からコアっぽい短い日本語を機械抽出（完璧ではないが繰り返し全文訳よりマシ） */
function extractChunkJpFromSentence(jp) {
  const s = polishJpFragment(jp);
  if (!s) return "";
  if (s.length <= 11) return s;
  const verb = s.match(
    /(.{0,8}?)([ぁ-んァ-ヶー一-龯A-Za-z0-9]+(?:してくれる|してもらえる|してもらう|していく|してくる|していない|している|していた|してしまう|しておく|していただく|できる|できるようになる|したがる|してほしい|してくれ|してみる|しすぎる|しそう|される|された|して|した|する|なる|なった|なり|いる|いた|くる|きた|ある|あった))$/
  );
  if (verb) {
    const chunk = `${verb[1]}${verb[2]}`.trim();
    if (chunk.length >= 2 && chunk.length <= 14) return chunk;
  }
  const noun = s.match(/([ぁ-んァ-ヶー一-龯]{2,10}(?:の[^、]{2,8})?)$/);
  if (noun && noun[1].length <= 12) return noun[1].trim();
  if (s.length <= 14) return s;
  return "";
}

function loadGrammarGlossary() {
  const map = new Map();
  for (const rel of [
    "data/english-grammar-part1.csv",
    "英語構文1−450 - シート1.csv",
  ]) {
    const p = path.join(root, rel);
    if (!fs.existsSync(p)) continue;
    const lines = fs.readFileSync(p, "utf8").split(/\n/).slice(1);
    for (const line of lines) {
      const i = line.indexOf(",");
      if (i < 0) continue;
      const en = line.slice(0, i).trim().toLowerCase();
      let jp = line.slice(i + 1).trim().replace(/^"|"$/g, "");
      if (jp.includes("/")) jp = jp.split("/")[0].trim();
      if (en && jp) map.set(en, jp);
    }
  }
  return map;
}

const GRAMMAR = loadGrammarGlossary();

/** @type {Record<string, string>} */
let byCore = {};
const glossPath = path.join(root, "data/core-jp-glossary.json");
if (fs.existsSync(glossPath)) {
  byCore = JSON.parse(fs.readFileSync(glossPath, "utf8"));
}

const CORE_GLOSS = new Map(
  Object.entries({
    "on time": "定時に",
    "landed in": "〜に到着",
    "packed with": "〜でぎゅうぎゅう",
    "got lost": "道に迷う",
    "kicked in": "効いてくる",
    "forgot my": "〜を忘れる",
    "is on the wall": "壁に貼ってある",
    "showed me to": "〜を〜へ案内",
    "walked me through": "順に説明する",
    "say hello": "挨拶する",
    "was full": "満員",
    "send me the agenda": "議題を送る",
    "team meeting at": "〜時に会議",
    "took notes": "メモを取る",
    "spoke quickly": "早口で話す",
    "seems really supportive": "協力的",
    "skipped breakfast": "朝食を抜く",
    "went to": "〜へ行く",
    "large portions": "多い量",
    "deadline is": "締め切りは",
    "walked back to": "〜へ歩いて戻る",
    "fell asleep": "寝落ちする",
    "heavy rain": "大雨",
    "got soaked": "ずぶ濡れ",
    "shared her umbrella": "傘を分けてくれる",
    "bow slightly": "軽くお辞儀",
    "getting dark": "暗くなる",
    "lit with": "〜で灯る",
    "asked how": "様子を尋ねる",
    "less stressful": "大変じゃない",
    "noticed a small mistake": "ミスに気づく",
    "brings something new": "新しいことがある",
    "first day at work": "初日",
    "forgot my umbrella": "傘を忘れる",
    "nervous but excited": "緊張とワクワク",
    "reached the client's office": "取引先に着く",
    "follow-up questions": "追加の質問",
    "asked to join": "加わるよう頼まれる",
    "proud of myself": "自分を誇る",
    "your patience": "お待ちいただくこと",
    "quick reply": "早い返信",
    "vending machine": "自動販売機",
    "rice ball": "おにぎり",
  }).map(([k, v]) => [k.toLowerCase(), v])
);

/** @type {Record<string, string>} */
let byDe = {};
const ovPath = path.join(root, "data/core-jp-overrides.json");
if (fs.existsSync(ovPath)) {
  byDe = JSON.parse(fs.readFileSync(ovPath, "utf8"));
}

export function resolveCoreJp(row) {
  if (row.coreJp && String(row.coreJp).trim()) return String(row.coreJp).trim();
  const hint = String(row.hint ?? "").trim();
  if (hint.includes("→")) {
    const m = hint.split("→").pop().trim();
    if (m) return m;
  }
  const de = String(row.de ?? "").replace(/[.?!]+$/, "").trim();
  const jp = String(row.jp ?? "").trim();
  const core = String(row.core ?? "").trim();
  if (!core) return "";

  if (byDe[de]) return byDe[de];

  const deL = de.toLowerCase();
  const cL = core.toLowerCase();

  if (byCore[cL]) return byCore[cL];
  if (CORE_GLOSS.has(cL)) return CORE_GLOSS.get(cL);
  if (GRAMMAR.has(cL)) return GRAMMAR.get(cL);

  for (const [en, jpG] of GRAMMAR) {
    if (en.length >= 4 && cL.includes(en)) return jpG;
  }

  return minimalCoreJp({ ...row, de, jp, core }) || "";
}