/**
 * CEFR split: B1- = one full sentence; B2+ = chunks/patterns only (no full sentence card).
 */
import { suggestDrillsFromSentence, asPattern, normalizeDe as normDe } from "./quiz-drill-suggest.mjs";
import { filterDrillCards, isAcceptableDrillCard, B2_QUIZ_LEVEL } from "./quiz-drill-quality.mjs";

export { B2_QUIZ_LEVEL };

export function dedupeCards(cards) {
  const keys = new Set();
  const unique = [];
  for (const card of cards) {
    const key = `${card.de}|${card.jp}`;
    if (keys.has(key)) continue;
    keys.add(key);
    unique.push(card);
  }
  return unique;
}

export function isFullSentenceCard(card, s, wordCount, normalizeDe) {
  const full = normalizeDe(s.full || s.chunks.join(" "));
  const d = normalizeDe(card.de);
  if (d === full) return true;
  if (d.includes("---")) return false;
  return wordCount(d) >= wordCount(full);
}

export function pickB1FullCard(primary, s, wordCount, normalizeDe) {
  const full = normalizeDe(s.full || s.chunks.join(" "));
  const exact = primary.find((c) => normalizeDe(c.de) === full);
  if (exact) return [exact];

  const noPattern = primary.filter((c) => !normalizeDe(c.de).includes("---"));
  if (noPattern.length) {
    const best = noPattern.reduce((a, b) => (wordCount(a.de) >= wordCount(b.de) ? a : b));
    if (wordCount(best.de) >= wordCount(full) - 2) return [best];
  }

  if (primary.length > 1) return [{ de: full, jp: s.jp }];

  return [{ de: full, jp: s.jp }];
}

function ensureJp(jp, min = 4) {
  let j = String(jp).trim();
  if (j.length < min && !j.includes("〜")) j = j.length >= 2 ? `${j}（意味）` : `〜${j}`;
  return j;
}

/** CSVチャンクから構文カードを最低2枚生成（B2フォールバック） */
export function fallbackB2FromCsv(s, validateOneCard) {
  const c = s.chunks.map((x) => normDe(x));
  if (c.length < 2) return [];

  let enLex, enTail;
  if (c.length === 2) {
    enLex = c[0].replace(/[,.]$/, "");
    enTail = c[1].replace(/[,.]$/, "");
  } else {
    enLex = `${c[0]} ${c[1]}`.replace(/[,.]$/, "");
    enTail = c.slice(2).join(" ").replace(/[,.]$/, "");
  }

  const t = s.jp.replace(/[。?？]$/, "");
  const parts = t.split("、");
  let jpLex = parts[0];
  let jpPat = parts[1] || t;
  const mHa = t.match(/^(.+?)(は|が)(.+)$/);
  if (mHa) {
    jpLex = mHa[1];
    jpPat = `〜${mHa[3].replace(/です$/, "").replace(/ます$/, "する")}`;
  } else if (!jpPat.includes("〜")) {
    jpPat = `〜${jpPat.replace(/です$/, "").replace(/ます$/, "する")}`;
  }

  const rows = [];
  const r1 = validateOneCard(normDe(enLex), ensureJp(jpLex), s.jp);
  const r2 = validateOneCard(asPattern(enTail), ensureJp(jpPat), s.jp);
  if (r1) rows.push(r1);
  if (r2) rows.push(r2);
  return rows;
}

export function buildB2ChunkGroup(ctx) {
  const {
    s,
    levelNum,
    primary,
    overrides,
    drillsByJp,
    validateCards,
    validateDrillCards,
    normalizeDe,
    wordCount,
    b2MaxChunks,
  } = ctx;

  let cards = [];

  if (overrides[s.jp]) {
    try {
      cards = validateCards(overrides[s.jp], s.jp);
    } catch {
      cards = [];
    }
    const nonFull = cards.filter((c) => !isFullSentenceCard(c, s, wordCount, normalizeDe));
    cards = nonFull.length ? nonFull : [];
  }

  cards = cards.filter((c) => isAcceptableDrillCard(c.de, c.jp, levelNum));

  if (!cards.length) {
    const drillSource = drillsByJp[s.jp] || suggestDrillsFromSentence(s);
    if (drillSource) {
      try {
        cards = validateDrillCards(drillSource, s.jp);
      } catch {
        cards = [];
      }
    }
    cards = filterDrillCards(cards, levelNum, b2MaxChunks);
  } else {
    cards = cards.slice(0, b2MaxChunks);
  }

  const safeValidate = (de, jp, sourceJp) => {
    try {
      return ctx.validateOneCard(de, jp, sourceJp);
    } catch {
      return null;
    }
  };

  if (!cards.length) {
    cards = fallbackB2FromCsv(s, safeValidate);
  }

  cards = cards.filter((c) => isAcceptableDrillCard(c.de, c.jp, levelNum));
  if (!cards.length) {
    cards = fallbackB2FromCsv(s, (de, jp, sourceJp) => safeValidate(de, ensureJp(jp), sourceJp));
  }

  cards = dedupeCards(cards).slice(0, b2MaxChunks);
  if (!cards.length) throw new Error(`No B2 chunks for: ${s.jp}`);
  return cards;
}