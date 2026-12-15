/**
 * Filter low-value drill cards (all quiz levels): short chips, stub patterns, EN/JP mismatch.
 */

import { wordCount, normalizeDe } from "./quiz-drill-suggest.mjs";

/** Level 17〜 = B2相当（日常〜前半B1）。これ未満は2語以下の断片ドリルを出さない */
export const B2_QUIZ_LEVEL = 17;

const SUBJECT_ONLY_PATTERN =
  /^(We'?re|We have|There is|There are|This will be|We expect|Production takes|We shipped|The ETA|I'll send you|I'll|We can|You can|It seems to be|Would it be|Shipment is|It's going through|There is|This is|Got it|I understand)\s*---\s*\??$/i;

function stripPattern(de) {
  return normalizeDe(de).replace(/\s*---\s*/g, " ").replace(/[.?!,]/g, "").trim();
}

function contentWordCount(de) {
  return wordCount(stripPattern(de));
}

function isPatternCard(de) {
  return de.includes("---");
}

/** 英語の穴と日本語の意味が明らかにズレている */
function isEnJpMisaligned(de, jp) {
  const j = String(jp).trim();
  const d = normalizeDe(de);
  if (/^We'?re\s*---/i.test(d) && /(在庫|遅延|バック)/.test(j) && !j.includes("〜")) return true;
  if (/^We have\s*---/i.test(d) && /在庫/.test(j) && !j.includes("〜")) return true;
  if (/^There is\s*---/i.test(d) && /遅延/.test(j) && !j.includes("〜")) return true;
  if (/^This will be\s*---/i.test(d) && /バックオーダー/.test(j)) return true;
  if (isPatternCard(d) && SUBJECT_ONLY_PATTERN.test(d)) return true;
  return false;
}

/**
 * @param {number} levelNum 1-based quiz level (1〜24)
 */
export function isAcceptableDrillCard(de, jp, levelNum) {
  const d = normalizeDe(de);
  const j = String(jp).trim();
  if (!d || !j) return false;
  if (isEnJpMisaligned(d, j)) return false;

  const pattern = isPatternCard(d);
  const cw = contentWordCount(d);
  const allowShortLex = levelNum >= B2_QUIZ_LEVEL;

  if (pattern) {
    if (SUBJECT_ONLY_PATTERN.test(d)) return false;
    if (cw <= 2 && !j.includes("〜")) return false;
    return true;
  }

  // 語彙チップ（穴なし）
  if (!allowShortLex && cw <= 2) return false;
  if (/^(here|today|tomorrow|Friday|Monday)$/i.test(d)) return false;
  if (/^(an?|the)\s+\w+$/i.test(d) && cw <= 2) return false;
  if (j.length <= 2 && !j.includes("〜")) return false;
  return true;
}

function drillScore(de, jp) {
  const pattern = isPatternCard(de);
  const cw = contentWordCount(de);
  let s = cw;
  if (pattern && jp.includes("〜")) s += 4;
  if (!pattern && cw >= 3) s += 2;
  if (/^(here|today|a delay|an alternative)$/i.test(stripPattern(de))) s -= 10;
  return s;
}

/**
 * @param {{ de: string, jp: string }[]} drills
 * @param {number} levelNum
 * @param {number} maxDrills default 1
 */
export function filterDrillCards(drills, levelNum, maxDrills = 1) {
  const ok = drills.filter((c) => isAcceptableDrillCard(c.de, c.jp, levelNum));
  ok.sort((a, b) => drillScore(b.de, b.jp) - drillScore(a.de, a.jp));
  return ok.slice(0, maxDrills);
}