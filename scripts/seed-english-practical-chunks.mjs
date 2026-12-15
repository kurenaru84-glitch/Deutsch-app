/**
 * Part2 データ源: data/story-chunks.json（物語ベース厳選）
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "data/story-chunks.json");
const out = path.join(root, "data/english-practical-chunks.json");

execSync("node scripts/generate-core-jp-glossary.mjs", { cwd: root, stdio: "inherit" });
const { resolveCoreJp } = await import("./core-jp-resolve.mjs");
const chunks = JSON.parse(fs.readFileSync(src, "utf8"));
const enriched = chunks.map((row) => {
  const coreJp = resolveCoreJp(row);
  const next = { ...row };
  if (coreJp) next.coreJp = coreJp;
  else delete next.coreJp;
  return next;
});
fs.writeFileSync(out, JSON.stringify(enriched, null, 2) + "\n");
const withJp = enriched.filter((r) => r.coreJp).length;
console.log(
  "Wrote",
  enriched.length,
  "-> data/english-practical-chunks.json (coreJp:",
  withJp + ")"
);