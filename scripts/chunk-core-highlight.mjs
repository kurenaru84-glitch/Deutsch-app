/**
 * カードの「覚えるコア」（コロケーション／型の核）を推定または明示 core を解決。
 */

const PHRASAL_LONG_FIRST = [
  "look forward to",
  "get used to",
  "run out of",
  "keep an eye on",
  "get in touch with",
  "come up with",
  "put up with",
  "double-check",
  "go through",
  "turn on",
  "turn off",
  "take off",
  "pick up",
  "set up",
  "check out",
  "sign up",
  "fill out",
  "find out",
  "figure out",
  "pay attention to",
  "make sure",
  "add up",
  "hit reply",
  "attach",
].sort((a, b) => b.length - a.length);

const LEAD_TRIM =
  /^(could we |could you |can we |can you |would you |I'd like to |we'd like to |we would like to |please |let me |I want to |I need to |I have to |don't forget to |remember to )/i;

export function resolveChunkCore(de, explicitCore) {
  if (explicitCore && String(explicitCore).trim()) return String(explicitCore).trim();
  if (!de) return "";
  const raw = String(de).trim();
  const lower = raw.toLowerCase();

  for (const p of PHRASAL_LONG_FIRST) {
    const i = lower.indexOf(p);
    if (i >= 0) return raw.slice(i, i + p.length);
  }

  let rest = raw;
  const lead = raw.match(LEAD_TRIM);
  if (lead) rest = raw.slice(lead[0].length);

  rest = rest.replace(/[.?!]+$/, "").trim();
  const words = rest.split(/\s+/).filter(Boolean);
  if (!words.length) return raw.replace(/[.?!]+$/, "");

  if (words.length <= 4) return words.join(" ");

  const m = rest.match(
    /^((?:reschedule|place|share|introduce|keep|update|remind|invite|mention|attach|spend|make sure|go sightseeing in|work with|show .+ around|be delayed because of|get lost on)\b[\w\s']*?)(?:\s+from|\s+by|\s+in|\s+on|\s+at|\s+if|\s+when|\s+that|\s+because|$)/i
  );
  if (m?.[1]) {
    const c = m[1].trim();
    if (c.split(/\s+/).length >= 2 && c.split(/\s+/).length <= 5) return c;
  }

  return words.slice(0, 4).join(" ");
}