/**
 * Practical English chunks (3+ words, no --- stubs) for 4-choice quiz.
 * Full sentences live in 文章モード / スーパー記憶 only.
 */

export const MIN_CHUNK_WORDS = 3;
export const CHUNKS_PER_LEVEL = 20;
export const DAILY_RATIO = 0.8;

const BUSINESS_RE =
  /会議|見積|納期|在庫|出荷|請求|契約|稟議|与信|フォロー|クライアント|案件|社内|報告|議事|発注|納品|ログ|デプロイ|見込|単価|ロット|通関|バックオーダー|quotation|shipment|invoice|deadline|stakeholder|meeting|deliverable|onboarding|pipeline|revenue|compliance/i;

const VERB_RE =
  /\b(am|is|are|was|were|be|been|have|has|had|do|does|did|can|could|will|would|should|may|might|must|need|want|like|look|take|make|get|give|go|come|see|know|think|tell|ask|work|try|help|keep|let|feel|leave|call|pay|meet|send|read|learn|talk|turn|move|live|believe|happen|include|continue|set|change|lead|understand|watch|follow|stop|create|speak|spend|grow|open|walk|win|teach|offer|remember|consider|appear|buy|serve|build|stay|fall|cut|reach|join|track|ship|reroute|expedite|relax|enjoy|wait|start|finish|miss|love|hate|hope|wish|agree|disagree|vote|raise|connect|exchange|recommend|order|discount|wrap|exchange|arrive|delay|customs|attach|share|forward|confirm|schedule|reschedule|cancel|propose|review|sign|approve|reject|negotiate|quote|bill|charge|refund|return|replace|install|upgrade|debug|deploy|merge|reply|forward|cc|bcc)\b/i;

const INCOMPLETE_THREE =
  /^(please find the|could you take|I'd like to|let me know|I want to|we need to|going to the)$/i;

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

export function splitChunkString(s) {
  s = s.trim();
  if (s.includes("|")) return s.split("|").map((c) => c.trim()).filter(Boolean);
  if (s.includes("/")) return s.split(/\s*\/\s*/).map((c) => c.trim()).filter(Boolean);
  return [s];
}

export function mergeRawChunks(chunks, minWords = MIN_CHUNK_WORDS) {
  const out = [];
  let buf = [];
  for (const raw of chunks) {
    buf.push(raw);
    const joined = normalizeDe(buf.join(" "));
    if (wordCount(joined) >= minWords) {
      out.push(joined);
      buf = [];
    }
  }
  if (buf.length) {
    const tail = normalizeDe(buf.join(" "));
    if (out.length) {
      const merged = normalizeDe(`${out[out.length - 1]} ${tail}`);
      if (wordCount(merged) >= minWords) out[out.length - 1] = merged;
      else out.push(tail);
    } else out.push(tail);
  }
  return out.map((d) => d.replace(/\s+([,.?!])/g, "$1").trim());
}

export function isBusinessSentence(s, sentenceIndex = 0, sentenceTotal = 480) {
  const blob = `${s.jp} ${s.full || ""}`;
  if (BUSINESS_RE.test(blob)) return true;
  const bizStart = Math.floor(sentenceTotal * DAILY_RATIO);
  return sentenceIndex >= bizStart;
}

/** そのまま口にできるか（the shipment --- 型や「Please find the」だけは不可） */
export function isPracticalChunk(de) {
  const d = normalizeDe(de).replace(/\?+$/, "?");
  if (!d || d.includes("---")) return false;
  const w = wordCount(d);
  if (w < MIN_CHUNK_WORDS) return false;
  if (w === 3 && INCOMPLETE_THREE.test(d)) return false;
  if (/^(to|and|or|but|so|who|which|that)\s+/i.test(d)) return false;
  if (/^(with the) \w+\.?$/i.test(d) && w <= 4) return false;
  if (/^on the other hand,?\s*$/i.test(d)) return false;
  if (/^[a-z]/.test(d) && !/^(as |it'?s |i'?m |i'?ve |i'?d |we'?re |we'?ve |let'?s |don'?t |got it)/i.test(d))
    return false;
  if (/^(we want to|I'd like to|need to|going to) \w+$/i.test(d) && w <= 5) return false;
  if (VERB_RE.test(d)) return true;
  if (/\b(for|on|in|at|to|from|with|by|about|through|during|before|after|without|within|into|onto|upon)\s+/i.test(d)) return true;
  if (/\b(first time|other hand|as soon|as far|as long|look forward|by the way|kind of|sort of)\b/i.test(d)) return true;
  if (w >= 4) return true;
  if (/^(the|a|an|my|your|our|their) \w+ \w+$/i.test(d) && !VERB_RE.test(d)) return false;
  return false;
}

export function jpForChunks(sentenceJp, enChunks) {
  const t = sentenceJp.replace(/[。?？]$/, "");
  const parts = t.split("、").map((p) => p.trim()).filter(Boolean);
  if (parts.length === enChunks.length) return parts;
  if (enChunks.length === 1) return [t];
  if (parts.length >= 2 && enChunks.length === 2) {
    return [parts[0], parts.slice(1).join("、")];
  }
  const mHa = t.match(/^(.+?[はが])(.+)$/);
  if (mHa && enChunks.length === 2) {
    return [mHa[1].replace(/[はが]$/, ""), mHa[2]];
  }
  const mBa = t.match(/^(.+?[ばればたら])(.+)$/);
  if (mBa && enChunks.length === 2) return [mBa[1], mBa[2]];
  return enChunks.map((_, i) => (i === 0 ? t.slice(0, Math.min(12, t.length)) : t.slice(Math.min(12, t.length)) || t));
}

export function extractChunkCards(sentence, overrides = {}) {
  const key = sentence.jp;
  if (overrides[key]?.length) {
    return overrides[key]
      .map((c) => ({ de: normalizeDe(c.de), jp: String(c.jp).trim() }))
      .filter((c) => c.de && c.jp && isPracticalChunk(c.de));
  }

  const merged = mergeRawChunks(sentence.chunks);
  const enChunks = merged.filter((d) => isPracticalChunk(d));
  if (!enChunks.length) return [];

  const jpChunks = jpForChunks(sentence.jp, enChunks);
  const cards = [];
  for (let i = 0; i < enChunks.length; i++) {
    let jp = (jpChunks[i] || sentence.jp).trim();
    if (jp.length < 2) jp = sentence.jp.replace(/[。?？]/, "");
    cards.push({ de: normalizeDe(enChunks[i]), jp });
  }
  return cards;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleStable(arr, seed) {
  const rng = mulberry32(seed);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 日常8 : ビジネス2 でレベルを組み立て */
export function buildLevels(allCards, { chunksPerLevel = CHUNKS_PER_LEVEL, dailyRatio = DAILY_RATIO } = {}) {
  const daily = [];
  const business = [];
  for (const c of allCards) {
    const card = { de: c.de, jp: c.jp };
    if (c.core) card.core = c.core;
    if (c.pattern) card.pattern = c.pattern;
    if (c.hint) card.hint = c.hint;
    if (c.coreJp) card.coreJp = c.coreJp;
    (c._biz ? business : daily).push(card);
  }
  const dailyN = shuffleStable(daily, 101);
  const bizN = shuffleStable(business, 202);
  let di = 0;
  let bi = 0;
  const perBiz = Math.max(1, Math.round(chunksPerLevel * (1 - dailyRatio)));
  const perDaily = chunksPerLevel - perBiz;
  const levels = [];

  while (di < dailyN.length || bi < bizN.length) {
    const lvl = [];
    for (let i = 0; i < perDaily && di < dailyN.length; i++) lvl.push(dailyN[di++]);
    for (let i = 0; i < perBiz && bi < bizN.length; i++) lvl.push(bizN[bi++]);
    while (lvl.length < chunksPerLevel && di < dailyN.length) lvl.push(dailyN[di++]);
    if (!lvl.length) break;
    levels.push(lvl);
  }
  return levels;
}