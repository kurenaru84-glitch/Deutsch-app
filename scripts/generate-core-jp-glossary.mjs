/**
 * story-chunks の各 core に短い辞書風 coreJp を一括付与 → data/core-jp-glossary.json
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function wordCount(s) {
  return String(s).trim().split(/\s+/).filter(Boolean).length;
}

function polishJp(jp) {
  return String(jp ?? "")
    .replace(/[。?？!！]/g, "")
    .replace(
      /^(私は|彼は|彼女は|私たちは|皆さんは|同僚が|上司は|電車は|会議は|火曜は|水曜は|木曜は|金曜は|土曜は|日曜は|月曜は|それは|ここは|隣人が|彼らは|誰かが|彼女は)/,
      ""
    )
    .replace(
      /(してください|ください|いただけますか|もらえますか|ありがとうございます|したいです|しています|でした|です|だ|だった|ね|よ)$/u,
      ""
    )
    .trim();
}

function toDictVerb(s) {
  return s
    .replace(/ていません$/u, "ていない")
    .replace(/ています$/u, "ている")
    .replace(/でした$/u, "だった")
    .replace(/ました$/u, "した")
    .replace(/ましょう$/u, "する")
    .replace(/ません$/u, "ない")
    .replace(/したい$/u, "する")
    .replace(/して$/u, "する")
    .replace(/した$/u, "する")
    .replace(/する$/u, "する");
}

function stripLeadContext(s) {
  let t = s;
  for (let i = 0; i < 3; i++) {
    const next = t
      .replace(
        /^(来週|今週|明日|今日|昨日|今朝|今夜|午前|午後|また|すぐに?|早めに|途中で|そこで|ここで|全体的に|少しずつ|何年かぶりに|途中|その後|そのとき|最初の|最後に)[、,]?/u,
        ""
      )
      .replace(/^[\d０-９一二三四五六七八九十]+時に[、,]?/u, "")
      .replace(/^[^、]{1,18}[、,]/u, (m) => (m.length > 6 ? "" : m));
    if (next === t) break;
    t = next.trim();
  }
  if (t.includes("、") && t.length > 9) {
    const parts = t.split("、").map((p) => p.trim()).filter(Boolean);
    t = parts[parts.length - 1];
  }
  return t.trim();
}

function extractPredicate(s) {
  const verb = s.match(
    /([ぁ-んァ-ヶー一-龯A-Za-z0-9・]+(?:しすぎる|していく|してくる|していない|している|していた|してしまう|しておく|してくれる|してもらう|できない|できる|できる|された|される|しない|した|して|する|なる|なった|なり|ある|あった|いる|いた|くる|きた|過ぎる|過ぎた))$/u
  );
  if (verb) return verb[1];
  const adj = s.match(/([ぁ-んァ-ヶー一-龯]{2,8}(?:い|いかった|くない|だった|な|的))$/u);
  if (adj) return adj[1];
  return s;
}

/** 手で磨いたコア辞書（機械より優先） */
const MANUAL = {
  "touch base": "打ち合わせする",
  "wake me up at": "起こす",
  "look forward to hearing from": "返信を楽しみにする",
  "get used to": "慣れる",
  "catch up on": "片付ける",
  "packed with": "ぎゅうぎゅう",
  "on time": "定時に",
  "point out": "指摘する",
  "follow up": "フォローする",
  "push back": "延期する",
  "agreed on": "合意する",
  "stop by": "立ち寄る",
  "split the bill": "割り勘",
  "stay late": "残業する",
  "double-check": "再確認する",
  "let me know": "知らせる",
  "cover for me": "代わりをお願いする",
  "in the loop": "情報共有",
  "fix that right away": "すぐ直す",
  "iron my": "アイロンをかける",
  "texted my boss": "上司に連絡する",
  "smelled amazing": "いい香り",
  "lit up": "彩る",
  "time flies": "時間が過ぎる",
  "chatted about": "おしゃべりする",
  "can't thank them enough": "感謝しきれない",
  "determined to": "決意する",
  "made a big difference": "大きな違い",
  "treat myself to": "ごほうびする",
  "went really well": "うまくいく",
  "getting the hang of": "コツをつかむ",
  "checked out at": "チェックアウト",
  "out of paper": "紙切れ",
  "go by": "行き交う",
  "propose something": "提案する",
  "see you tomorrow": "また会う",
  "wrapped up": "締めくくる",
  "ordered drinks": "飲み物を注文",
  "mentioned a trip": "旅行の話",
  "greeted me": "挨拶する",
  "recognized several faces": "見覚えがある",
  "joined the morning briefing": "ブリーフィング参加",
  "memorable first week": "思い出深い一週間",
  "more time to decide": "検討の時間",
  "long but rewarding": "やりがいがある",
  "a question about": "質問する",
  "corrected her pronunciation": "発音を直す",
  "bought small souvenirs": "お土産を買う",
  "unpacked my suitcase": "荷物を片付ける",
  "stopped working": "動かなくなる",
  "all your help": "助けてくれて",
  "first day at work": "初日",
  "forgot my": "〜を忘れる",
  "nervous but excited": "緊張とワクワク",
  "team meeting at": "会議がある",
  "deadline is": "締め切り",
  "shared her umbrella": "傘を分けてくれる",
  "asked to join": "加わるよう頼まれる",
  "lit with": "〜で灯る",
  "less stressful": "大変じゃない",
  "later than planned": "予定より遅く",
  "welcomed us warmly": "温かく迎える",
  "totally new": "初めての味",
  "tidy my": "片付ける",
  "out loud": "声に出す",
  "before bed": "寝る前に",
  "told her honestly": "正直に話す",
  "grateful for": "感謝する",
  "unpack my suitcase": "荷物を片付ける",
  "consider all the options": "選択肢を検討",
  "brings something new": "新しいことがある",
  "head on": "立ち向かう",
  "under pressure": "冷静さ",
  "self-introduction": "自己紹介",
  "introduce you to": "紹介する",
  "review my draft": "草稿を確認",
  "gave a short presentation": "プレゼンする",
  "agree to meet": "会うことに合意",
  "feel a bit overwhelmed": "圧倒される",
  "walked me through": "順に説明",
  "look forward to hearing from": "返信を楽しみに",
  "reached the client's office": "取引先に着く",
  "exchange business cards": "名刺交換",
  "send me the agenda": "議題を送る",
  "check my inbox": "受信箱を確認",
  "learn their names": "名前を覚える",
  "order from a vending machine": "自販機で買う",
  "set an early alarm": "アラームをセット",
  "finish the report": "報告書を終える",
  "keep everyone in the loop": "情報共有",
  "your patience": "お待ちいただく",
  "quick reply": "早い返信",
  "pay attention to": "注意する",
  "make sure": "確実にする",
  "run out of": "使い切る",
  "sign up for": "申し込む",
  "fill out": "記入する",
  "double-check the numbers": "数字を再確認",
  "wake me up at": "起こす",
};

const MAX_GLOSS_LEN = 11;

function finalizeGloss(s) {
  let t = toDictVerb(String(s ?? "").trim());
  if (t.length <= MAX_GLOSS_LEN) return t;
  const tail = t.match(/([ぁ-んァ-ヶー一-龯]{2,7}する)$/u);
  if (tail && tail[1].length <= MAX_GLOSS_LEN) return tail[1];
  return t.slice(0, MAX_GLOSS_LEN);
}

export function minimalCoreJp(row) {
  const core = String(row.core ?? "").trim();
  const cL = core.toLowerCase();
  if (MANUAL[cL]) return MANUAL[cL];

  const hint = String(row.hint ?? "").trim();
  if (hint.includes("→")) {
    const tail = hint.split("→").pop().trim();
    if (tail.length <= 12) return tail;
  }

  let s = stripLeadContext(polishJp(row.jp));
  s = extractPredicate(s);
  s = toDictVerb(s);

  if (s.length > 11) {
    s = s.replace(/^の/, "");
    s = extractPredicate(s);
    s = toDictVerb(s);
  }

  if (s.length > 12) {
    const m = s.match(/([ぁ-んァ-ヶー一-龯]{2,6}(?:する|した|できる|いる|ある|ない))/);
    if (m) s = m[1];
  }

  return finalizeGloss(s);
}

function main() {
  const rows = JSON.parse(fs.readFileSync(path.join(root, "data/story-chunks.json"), "utf8"));
  const glossary = {};
  for (const r of rows) {
    const core = String(r.core ?? "").trim();
    if (!core) continue;
    const key = core.toLowerCase();
    if (!glossary[key]) glossary[key] = minimalCoreJp(r);
  }
  const out = path.join(root, "data/core-jp-glossary.json");
  fs.writeFileSync(out, JSON.stringify(glossary, null, 2) + "\n");
  const vals = Object.values(glossary);
  const long = vals.filter((v) => v.length > 11);
  console.log("cores", Object.keys(glossary).length, "long>11", long.length);
  console.log("touch base:", glossary["touch base"]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();