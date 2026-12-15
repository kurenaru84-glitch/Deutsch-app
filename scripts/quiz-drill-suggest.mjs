/**
 * Chunk-aligned drill pair suggestions (pattern + lexical), CSV-aware.
 */

export const MAX_DRILL_WORDS = 6;

export function wordCount(de) {
  const t = String(de ?? "")
    .replace(/---/g, "")
    .replace(/[.?!,]/g, "")
    .trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

export function normalizeDe(de) {
  return String(de ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\.{3}/g, "…");
}

export function asPattern(de) {
  const d = normalizeDe(de).replace(/\.$/, "").replace(/\?$/, "");
  if (d.includes("---")) return normalizeDe(de);
  const suffix = String(de).includes("?") ? " ---" + "?" : " ---";
  return d + suffix;
}

function stripEn(s) {
  return normalizeDe(s).replace(/[,.]$/, "");
}

const PATTERN_FIRST =
  /^(If |When |Would |Could |Can I |Can you |May I |I'd like |I'll |I've |I'm |It's |It is |It seems |You can |We can |We look |We need |We'?ll |We'll |Please |Sorry |This is |There is |We expect |Would it |Do you |Are you |Is there |Have you |Let me |Just to |As far |As long |On the other |Could I |One moment|Got it|I look forward|I can join|I'll join|I'll email|I'll reach|I'll send|I'm on |I'm heading|What time |How are |Nice to |Long time )/i;

function pickEnPair(chunks) {
  const c = chunks.map((x) => normalizeDe(x));
  if (c.length === 2) {
    return {
      a: stripEn(c[0]),
      b: stripEn(c[1]),
      patternFirst: PATTERN_FIRST.test(c[0]) || /^I\s/i.test(c[0]),
    };
  }
  if (c.length === 3) {
    const ab = stripEn(`${c[0]} ${c[1]}`);
    const c2 = stripEn(c[2]);
    if (wordCount(ab) <= MAX_DRILL_WORDS && wordCount(c2) <= MAX_DRILL_WORDS) {
      return { a: ab, b: c2, patternFirst: PATTERN_FIRST.test(c[0]) || /^I\s|^We\s|^It'?s/i.test(c[0]) };
    }
    const bc = stripEn(`${c[1]} ${c[2]}`);
    const c0 = stripEn(c[0]);
    if (wordCount(c0) <= MAX_DRILL_WORDS && wordCount(bc) <= MAX_DRILL_WORDS) {
      return { a: c0, b: bc, patternFirst: PATTERN_FIRST.test(c[0]) };
    }
    return null;
  }
  if (c.length === 4) {
    const ab = stripEn(`${c[0]} ${c[1]}`);
    const cd = stripEn(`${c[2]} ${c[3]}`);
    if (wordCount(ab) <= MAX_DRILL_WORDS && wordCount(cd) <= MAX_DRILL_WORDS) {
      return { a: ab, b: cd, patternFirst: PATTERN_FIRST.test(c[0]) };
    }
  }
  return null;
}

function splitJp(jp) {
  const t = jp.replace(/[。?？]$/, "");
  const parts = t.split("、");
  if (parts.length >= 2) return [parts[0].trim(), parts.slice(1).join("、").trim()];

  const mBa = t.match(/^(.+?[ばればたら])(.+)$/);
  if (mBa) return [mBa[1].trim(), mBa[2].trim()];

  const mHa = t.match(/^(.+?)(は|が)(.+)$/);
  if (mHa) return [mHa[1].trim(), (mHa[2] + mHa[3]).trim()];

  const mNi = t.match(/^(.+?に)(.+)$/);
  if (mNi && t.length > 6) return [mNi[1].replace(/に$/, "").trim(), mNi[2].trim()];

  return null;
}

function patternJpFromFull(jp) {
  const t = jp.replace(/[。?？]$/, "");
  const rules = [
    [/難しい/, "〜は難しい"],
    [/提案/, "〜を提案する"],
    [/検討/, "〜を検討する"],
    [/単価/, "単価を下げられる"],
    [/最小ロット/, "最小ロットは〜"],
    [/在庫があり/, "在庫がある"],
    [/在庫切れ/, "在庫がない"],
    [/入荷予定/, "入荷予定は〜"],
    [/バックオーダー/, "バックオーダーになる"],
    [/納期/, "納期は〜"],
    [/生産に.+かか/, "生産に〜かかる"],
    [/早める|可能でしょうか/, "〜は可能か"],
    [/出荷.+予定/, "出荷予定は〜"],
    [/発送/, "〜を発送した"],
    [/追跡番号/, "追跡番号を伝える"],
    [/配送状況/, "配送状況を確認できる"],
    [/到着予定/, "到着予定は〜"],
    [/遅延/, "遅延がある"],
    [/港で/, "港で止まっている"],
    [/通関/, "通関手続き中"],
    [/歓迎/, "〜を歓迎する"],
    [/共有/, "〜を共有する"],
    [/送り/, "〜を送る"],
    [/確認/, "〜を確認する"],
    [/参加/, "〜に参加する"],
    [/連絡/, "〜に連絡する"],
    [/メール/, "メールする"],
    [/予約/, "予約している"],
    [/支払/, "〜で払える"],
    [/迷い/, "道に迷った"],
    [/降って/, "雨が降っている"],
    [/遅れて/, "遅れている"],
    [/待って/, "ちょっと待って"],
    [/わかり/, "わかった"],
    [/大丈夫/, "大丈夫"],
    [/了解/, "了解した"],
    [/対応/, "対応する"],
    [/遅れそう/, "少し遅れそう"],
    [/会議/, "会議に参加できる"],
    [/何時/, "今何時ですか"],
    [/おすすめ/, "おすすめは何か"],
    [/いくら/, "いくらですか"],
    [/トイレ/, "トイレはどこか"],
    [/天気/, "いい天気だ"],
    [/暑い/, "暑い"],
    [/忙し/, "忙しかった"],
    [/元気/, "お元気ですか"],
    [/久しぶり/, "久しぶり"],
    [/はじめまして|初めまして/, "はじめまして"],
    [/よろしく/, "よろしくお願いします"],
    [/聞こえ/, "聞こえなかった"],
    [/お待ち/, "少々お待ちください"],
  ];
  for (const [re, out] of rules) {
    if (re.test(t)) return out;
  }

  const parts = splitJp(jp);
  if (!parts) return null;
  const pred = parts[1].replace(/^(は|が)/, "");
  if (pred.includes("ですか")) return "〜ですか";
  if (pred.includes("ください")) return "〜ください";
  if (pred.endsWith("ます")) return `〜${pred.replace(/ます$/, "する")}`;
  if (pred.endsWith("です")) return `〜${pred.replace(/です$/, "")}`;
  if (pred.length >= 2) return `〜${pred}`;
  return null;
}

function lexJpFromSplit(jp, tailEn, patternFirst) {
  const parts = splitJp(jp);
  const t = jp.replace(/[。?？]$/, "");
  const te = tailEn.toLowerCase();

  if (/alternative/.test(te)) return "代替案";
  if (/tracking/.test(te)) return "追跡番号";
  if (/schedule/.test(te)) return "スケジュール";
  if (/link/.test(te)) return "リンク";
  if (/card/.test(te)) return "カード";
  if (/online/.test(te)) return "オンライン";
  if (/meeting/.test(te)) return "会議";
  if (/tomorrow/.test(te) && /明日/.test(t)) return "明日までに";
  if (/tonight|night/.test(te) && /昨/.test(t)) return "昨夜";
  if (/home/.test(te) && /家/.test(t)) return "家で";
  if (/here/.test(te)) return "こちら";
  if (/quantity|increase/.test(te) && /数量/.test(t)) return "単価を下げられる";
  if (/unit price|lower/.test(te)) return "単価";
  if (/ways to reduce|reduce cost/.test(te)) return "コストを抑える方法";
  if (/these conditions/.test(te)) return "この条件で";
  if (/three weeks|two weeks|mid|next week|friday/.test(te)) {
    if (/来週/.test(t)) return "来週";
    if (/3週間/.test(t)) return "約3週間";
    if (/2週間/.test(t)) return "約2週間";
    if (/中旬/.test(t)) return "来月中旬";
    if (/金曜/.test(t)) return "金曜日";
  }
  if (/customs/.test(te)) return "通関";
  if (/port/.test(te)) return "港";
  if (/delay/.test(te)) return "遅延";
  if (/stock/.test(te) && /切れ/.test(t)) return "在庫切れ";
  if (/stock/.test(te)) return "在庫";
  if (/back order/.test(te)) return "バックオーダー";
  if (/today/.test(te) && /本日/.test(t)) return "本日";
  if (/you\?|how are/.test(te)) return "お元気";
  if (/see/.test(te) && /久/.test(t)) return "久しぶり";
  if (/meet/.test(te)) return "初対面";
  if (/work for you|3 p\.m\./.test(te)) return "午後3時";
  if (/tomorrow morning/.test(te)) return "明日の午前中";
  if (/later/.test(te) && /後/.test(t)) return "あとで";
  if (/something/.test(te) && /確認/.test(t)) return "確認したいこと";
  if (/it\?|is it/.test(te) && /何時/.test(t)) return "何時";
  if (/sit here/.test(te)) return "ここに座る";
  if (/understand|got it/.test(te)) return "理解した";
  if (/fine\.|problem/.test(te)) return "問題ない";

  if (parts) {
    const [head, tail] = parts;
    if (patternFirst) {
      const lex = tail.replace(/^(は|が)/, "").replace(/です$/, "").replace(/ます$/, "");
      if (lex.length >= 2 && lex.length <= 14) return lex;
      return head.length <= 10 ? head : null;
    }
    return head.length <= 12 ? head : null;
  }

  const mWo = t.match(/^(.+?)を(.+)$/);
  if (mWo && mWo[1].length <= 10) return mWo[1];
  return null;
}

function badLexJp(j) {
  if (!j || j.length < 2) return true;
  if (/^(提案|お知ら|検討|配送|出荷|早める|します|です|コスト)$/.test(j)) return true;
  if (/をお知ら$/.test(j)) return true;
  return false;
}

/**
 * @param {{ jp: string, chunks: string[] }} s
 * @returns {{ de: string, jp: string }[] | null}
 */
export function suggestDrillsFromSentence(s) {
  const picked = pickEnPair(s.chunks);
  if (!picked) return null;
  const { a, b, patternFirst } = picked;
  if (wordCount(a) > MAX_DRILL_WORDS || wordCount(b) > MAX_DRILL_WORDS) return null;

  const patJp = patternJpFromFull(s.jp);
  const lxJp = lexJpFromSplit(s.jp, b, patternFirst);
  if (!patJp || badLexJp(lxJp)) return null;

  if (patternFirst) {
    const cards = [
      { de: asPattern(a), jp: patJp },
      { de: b, jp: lxJp },
    ];
    if (cards[0].jp === cards[1].jp) return null;
    return cards;
  }

  const cards = [
    { de: a, jp: lxJp },
    { de: asPattern(b), jp: patJp },
  ];
  if (cards[0].jp === cards[1].jp) return null;
  return cards;
}