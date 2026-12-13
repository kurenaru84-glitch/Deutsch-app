/**
 * Appends batch-2 B2–C1 vocabulary. Run: node scripts/append-german-b2c1-batch2.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const csvPath = path.join(root, "data/german-b2c1.csv");

/** de|jp per line */
const LINES = `
die Auseinandersetzung|議論・論争
sich auseinandersetzen mit|〜と向き合う・論じる
die Herausforderung|課題・挑戦
herausfordern|挑戦する・試す
die Voraussetzung|前提
unerlässlich|不可欠な
unvermeidlich|避けられない
unverzichtbar|欠かせない
die Belastung|負担
belasten|負担をかける
die Entlastung|負担軽減
entlasten|負担を軽減する
die Verpflichtung|義務
verpflichten|義務付ける
die Berechtigung|権限・正当性
berechtigt|正当な・権限がある
die Zuständigkeit|管轄
die Kompetenz|権限・能力
kompetent|有能な
die Erfahrung|経験
erfahren|経験豊富な
die Kenntnis|知識
die Fachkenntnis|専門知識
sachkundig|専門的な
die Expertise|専門性
der Sachverhalt|事情・事実関係
die Tatsache|事実
tatsächlich|実際に
vermeintlich|所謂の・一見
angeblich| allegedly・ allegedly うわさでは
mutmaßlich|推定される
die Vermutung|推測
vermuten|推測する
die Annahme|仮定・受け入れ
annehmen|想定する・受け入れる
die Hypothese|仮説
die These|テーゼ・主張
die Behauptung|主張
behaupten|主張する
die Argumentation|論証
argumentieren|論じる
überzeugen|説得する
überzeugend|説得力がある
die Überzeugung|確信
zweifeln an|〜を疑う
der Zweifel|疑い
zweifelhaft|疑わしい
die Gewissheit|確実性
sicherlich|確かに
zweifellos|疑いなく
die Schlussfolgerung|結論
folgern|推論する
schließen auf|〜から推測する
die Interpretation|解釈
interpretieren|解釈する
die Perspektive|視点
aus Sicht von|〜の観点から
im Hinblick auf|〜に照らして
hinsichtlich|〜に関して
bezüglich|〜に関して
betreffend|〜に関する
im Rahmen von|〜の範囲で
im Zuge von|〜に伴い
aufgrund|〜に基づき
infolge|〜の結果として
trotz|〜にもかかわらず
wegen|〜のために
aufgrund dessen|そのため
demzufolge|それに従い
demnach|それによれば
folglich|その結果
somit|従って
insofern|その点では
soweit|〜する限り
solange|〜している間
sofern|〜である限り
falls|〜の場合
sobald|〜するとすぐ
nachdem|〜した後で
bevor|〜する前に
während|〜の間
innerhalb|〜以内に
außerhalb|〜の外で
oberhalb|〜より上に
unterhalb|〜より下に
entlang|〜に沿って
gegenüber|〜の向かい
unweit|〜の近く
in der Nähe von|〜の近く
die Entfernung|距離
entfernt|離れた
die Annäherung|接近・近似
sich annähern|近づく
die Verbindung|接続・関係
verbinden|結びつける
die Trennung|分離
trennen|分離する
die Unterscheidung|区別
unterscheiden|区別する
der Unterschied|違い
die Gemeinsamkeit|共通点
gemeinsam|共同の
die Kooperation|協力
kooperieren|協力する
die Zusammenarbeit|協働
zusammenarbeiten|協力する
die Abstimmung|調整・合意
abstimmen|調整する
die Vereinbarung|合意
vereinbaren|合意する
die Einigung|一致・和解
sich einigen|合意する
der Kompromiss|妥協
kompromissbereit|妥協姿勢の
die Einwirkung|影響
auswirken auf|〜に影響する
beeinträchtigen|損なう
die Beeinträchtigung|障害・損害
beeinträchtigt|損なわれた
die Störung|障害・トラブル
stören|妨げる
behindern|妨げる
die Behinderung|障害
ermöglichen|可能にする
die Möglichkeit|可能性
möglich|可能な
unmöglich|不可能な
die Unmöglichkeit|不可能
die Gelegenheit|機会
gelegentlich|時折
die Absicht|意図
beabsichtigen|意図する
absichtlich|故意に
unabsichtlich|意図せず
die Motivation|動機
motivieren|動機づける
motiviert|意欲的な
die Bereitschaft|意欲・準備
bereit|準備ができた
die Weigerung|拒否
sich weigern|拒む
die Nachgiebigkeit|譲歩
nachgiebig|柔軟な
starr|硬直した
flexibel|柔軟な
die Flexibilität|柔軟性
anpassen|適応させる
sich anpassen|適応する
die Anpassung|適応
die Veränderung|変化
verändern|変える
sich verändern|変わる
die Veränderlichkeit|変動性
veränderlich|変わりやすい
beständig|安定した
die Beständigkeit|安定性
konstant|一定の
die Konstante|定数
die Schwankung|変動
schwanken|揺れる・変動する
die Volatilität|変動性・不安定さ
volatil|不安定な
die Stabilität|安定
stabil|安定した
die Sicherheit|安全・確実性
sicher|安全な・確実な
unsicher|不確かな
die Unsicherheit|不確実性
das Risiko|リスク
riskieren|危険を冒す
riskant|危険な
die Gefahr|危険
gefährlich|危険な
die Vorsicht|注意
vorsichtig|慎重な
die Umsicht|思慮
umsichtig|思慮深い
die Achtsamkeit|注意深さ
achtsam|注意深い
die Sorgfalt|注意・丁寧さ
sorgfältig|丁寧な
nachlässig|不注意な
die Nachlässigkeit|不注意
die Genauigkeit|正確さ
genau|正確な
ungenau|不正確な
die Präzision|精度
präzise|精密な
die Zuverlässigkeit|信頼性
zuverlässig|信頼できる
unzuverlässig|信用できない
die Verlässlichkeit|確実性
verlässlich|頼りになる
die Pünktlichkeit|時間厳守
pünktlich|時間通りの
verspätet|遅れた
die Verspätung|遅刻・遅延
rechtzeitig|間に合って
fristgerecht|期限内の
die Fristüberschreitung|期限超過
überschreiten|超える
unterschreiten|下回る
der Mindestwert|最小値
der Höchstwert|最大値
der Durchschnitt|平均
durchschnittlich|平均的な
im Durchschnitt|平均して
die Mehrheit|大多数
die Minderheit|少数
überwiegend|主に
hauptsächlich|主に
überwiegend|大部分
gelegentlich|時々
häufig|頻繁に
selten|めったにない
die Häufigkeit|頻度
die Seltenheit|希少性
regelmäßig|定期的に
unregelmäßig|不規則な
die Regelmäßigkeit|規則性
die Kontinuität|継続性
kontinuierlich|継続的な
anhaltend|持続する
vorübergehend|一時的な
dauerhaft|永続的な
die Dauer|持続時間
andauern|続く
verlängern|延長する
verkürzen|短縮する
die Verlängerung|延長
die Verkürzung|短縮
die Verlängerungsoption|延長オプション
die Kündigungsfrist|解約予告期間
kündigen|解約する・解雇する
die Kündigung|解約・解雇
die Probezeit|試用期間
die Befristung|期限付け
befristet|期限付きの
unbefristet|無期限の
die Festanstellung|正社員雇用
der Festvertrag|定期契約
der Rahmenvertrag|基本契約
die Zusatzvereinbarung|追加合意
die Anlage|別紙・添付
der Anhang|付録
die Beilage|添付書類
beifügen|添付する
beiliegen|同封される
die Kopie|コピー
kopieren|複写する
das Original|原本
duplizieren|複製する
die Duplizierung|重複
doppelt|二重の
eindeutig|明確な
die Eindeutigkeit|明確さ
mehrdeutig|曖昧な
die Mehrdeutigkeit|曖昧さ
unklar|不明瞭な
verständlich|理解しやすい
die Verständlichkeit|分かりやすさ
missverständlich|誤解を招く
das Missverständnis|誤解
missverstehen|誤解する
klarstellen|明確にする
präzisieren|明確化する
die Präzisierung|明確化
formulieren|表現する
die Formulierung|表現・文言
umformulieren|言い換える
paraphrasieren|言い換える
die Paraphrase|言い換え
zusammenfassen|要約する
die Zusammenfassung|要約
der Überblick|概要
überblicken|俯瞰する
die Details|詳細
im Detail|詳細に
ausführlich|詳しい
knapper|簡潔な
die Kürze|簡潔さ
kürzen|短くする
die Verdichtung|圧縮・凝縮
verdichten|凝縮する
die Erweiterung|拡張
erweitern|拡大する
vergrößern|大きくする
verkleinern|小さくする
die Reduzierung|削減
reduzieren|減らす
senken|下げる
erhöhen|上げる
die Erhöhung|値上げ
die Senkung|値下げ
anheben|引き上げる
absenken|引き下げる
die Anpassung|調整
anpassen an|〜に合わせる
die Angleichung|均し
angleichen|均す
der Ausgleich|均衡
ausgleichen|均衡させる
kompensieren|補償する
die Kompensation|補償
die Entschädigung|賠償
entschädigen|賠償する
die Abfindung|解雇慰謝料
schadenersatzpflichtig|損害賠償責任がある
der Schadensersatz|損害賠償
die Haftungsbeschränkung|責任制限
ausschließen|除外する
der Ausschluss|除外
ausgeschlossen|除外される
der Ausschlussgrund|除外理由
die Ausnahme|例外
ausnahmsweise|例外的に
grundsätzlich|原則として
ausnahmslos|例外なく
regelmäßig|規則的に
die Regel|規則
die Ausnahmeregelung|例外規定
die Regelung|規制・規定
regeln|規定する
die Bestimmung|規定
bestimmen|定める
festlegen|定める
die Festlegung|設定
vorschreiben|義務づける
die Vorschrift|規則
die Compliance|コンプライアンス
compliance-konform|コンプラ準拠の
die Auditierung|監査
auditieren|監査する
die Revision|監査
der Revisor|監査人
die Prüfung|検査・試験
prüfen|検査する
die Kontrolle|管理・監督
kontrollieren|管理する
überwachen|監視する
die Überwachung|監視
die Dokumentation|記録
dokumentieren|記録する
belegen|証明する
der Beleg|証憑
der Nachweis|証明
nachweisen|証明する
der Beweis|証拠
beweisen|証明する
die Beweislast|立証責任
die Vermutung|推定
widerlegen|反証する
die Richtigkeit|正確性
bestätigen|確認する
die Bestätigung|確認書
widerrufen|撤回する
der Widerruf|撤回
rückgängig machen|取り消す
anfechten|争う（法廷で）
die Anfechtung|取消し訴え
gültig|有効な
ungültig|無効な
die Gültigkeit|有効性
die Wirksamkeit|効力
wirksam|効力を持つ
unwirksam|無効力の
`.trim().split("\n");

function parseExisting(text) {
  const set = new Set();
  for (const line of text.split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const i = line.indexOf(",");
    if (i < 0) continue;
    set.add(line.slice(0, i).trim() + "|" + line.slice(i + 1).trim());
  }
  return set;
}

function main() {
  const existing = parseExisting(fs.readFileSync(csvPath, "utf8"));
  const added = [];
  for (const line of LINES) {
    const i = line.indexOf("|");
    const de = line.slice(0, i).trim();
    const jp = line.slice(i + 1).trim();
    const key = de + "|" + jp;
    if (existing.has(key)) continue;
    existing.add(key);
    added.push({ de, jp });
  }
  if (!added.length) {
    console.log("No new rows");
    return;
  }
  const esc = (s) => (s.includes(",") ? `"${s.replace(/"/g, '""')}"` : s);
  const append = added.map((r) => `${esc(r.de)},${esc(r.jp)}`).join("\n") + "\n";
  fs.appendFileSync(csvPath, append);

  const allLines = fs.readFileSync(csvPath, "utf8").split(/\r?\n/).filter((l) => l.trim());
  const words = [];
  for (let n = 1; n < allLines.length; n++) {
    const idx = allLines[n].indexOf(",");
    const de = allLines[n].slice(0, idx).trim().replace(/^"|"$/g, "");
    const jp = allLines[n].slice(idx + 1).trim().replace(/^"|"$/g, "");
    words.push({ de, jp });
  }
  const escJs = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  let js = "window.GERMAN_B2C1_WORDS = [\n";
  for (const w of words) js += `  { de: "${escJs(w.de)}", jp: "${escJs(w.jp)}" },\n`;
  js += "];\n";
  fs.writeFileSync(path.join(root, "words-german-b2c1.js"), js);
  console.log("Added:", added.length, "Total:", words.length);
}

main();