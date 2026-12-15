/**
 * 未解決の coreJp を一覧し、data/core-jp-overrides.json を足し込むたたき台を出す。
 * 手で直したあと seed を再実行。
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { resolveCoreJp } from "./core-jp-resolve.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const rows = JSON.parse(fs.readFileSync(path.join(root, "data/story-chunks.json"), "utf8"));
const ovPath = path.join(root, "data/core-jp-overrides.json");
let overrides = {};
if (fs.existsSync(ovPath)) overrides = JSON.parse(fs.readFileSync(ovPath, "utf8"));

let missing = [];
for (const r of rows) {
  const jp = resolveCoreJp(r);
  if (!jp) missing.push({ de: r.de, core: r.core, sentenceJp: r.jp });
}

console.log("resolved", rows.length - missing.length, "/", rows.length, "missing", missing.length);
if (missing.length) console.log(JSON.stringify(missing.slice(0, 25), null, 2));