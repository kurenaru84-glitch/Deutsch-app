/**
 * Quality quiz cards for sentences over 6 words. node scripts/seed-english-quiz-paraphrase.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** @type {[string, {de: string, jp: string}[]][]} */
const ROWS = [
  ["週末は何をしましたか？", [{ de: "What did you do this weekend?", jp: "週末は何をしましたか？" }]],
  ["ここに座っていいですか？", [{ de: "Can I sit here?", jp: "ここに座っていいですか？" }]],
  [
    "よろしくお願いします。",
    [
      { de: "I look forward to ---", jp: "これからよろしく" },
      { de: "working with you.", jp: "お願いします" },
    ],
  ],
  ["確認お願いします。", [{ de: "Please check when you can.", jp: "確認お願いします。" }]],
  [
    "前回の続きから始めましょう。",
    [
      { de: "Let's pick up ---", jp: "続きから始めよう" },
      { de: "where we left off.", jp: "前回のところ" },
    ],
  ],
  ["対応遅れてすみません。", [{ de: "Sorry for the late reply.", jp: "対応遅れてすみません。" }]],
  [
    "彼女はピアノを弾くのが上手です。",
    [
      { de: "She's good at ---", jp: "〜が上手です" },
      { de: "playing the piano.", jp: "ピアノを弾くの" },
    ],
  ],
  [
    "もっと練習すれば上手になるでしょう。",
    [
      { de: "If you practice more, ---", jp: "もっと練習すれば" },
      { de: "you'll get better.", jp: "上手になるでしょう" },
    ],
  ],
  ["ここで写真を撮ってもいいですか？", [{ de: "Can I take photos here?", jp: "ここで写真を撮ってもいいですか？" }]],
  ["次の駅で降ります。", [{ de: "I'm off at the next station.", jp: "次の駅で降ります。" }]],
  ["このバスは空港に行きますか？", [{ de: "Does this bus reach the airport?", jp: "このバスは空港に行きますか？" }]],
  ["荷物が重すぎて持てません。", [{ de: "The bag is too heavy.", jp: "荷物が重すぎて持てません。" }]],
  ["母は毎日料理を作ってくれます。", [{ de: "My mom cooks for us daily.", jp: "母は毎日料理を作ってくれます。" }]],
  ["弟はサッカー部に入っています。", [{ de: "My brother's on the soccer team.", jp: "弟はサッカー部に入っています。" }]],
  ["夏休みは海に行きたいです。", [{ de: "I want to visit the beach.", jp: "夏休みは海に行きたいです。" }]],
  ["冬はスキーが楽しみです。", [{ de: "I look forward to skiing.", jp: "冬はスキーが楽しみです。" }]],
  ["努力すれば夢は叶うと信じています。", [{ de: "I believe dreams can come true.", jp: "努力すれば夢は叶うと信じています。" }]],
  [
    "負けても次は頑張ろう。",
    [
      { de: "Even if we lose, ---", jp: "負けても" },
      { de: "let's do our best next time.", jp: "次は頑張ろう" },
    ],
  ],
  ["荷物を車に積んだ。", [{ de: "I put bags in the car.", jp: "荷物を車に積んだ。" }]],
  ["昨日、友達と映画を見に行きました。", [{ de: "I saw a movie with friends.", jp: "昨日、友達と映画を見に行きました。" }]],
  ["彼を空港まで見送った。", [{ de: "I took him to the airport.", jp: "彼を空港まで見送った。" }]],
  ["彼はずっとスマホを見ている。", [{ de: "He's on his phone all day.", jp: "彼はずっとスマホを見ている。" }]],
  ["二人とも来ると思います。", [{ de: "I think they'll both come.", jp: "二人とも来ると思います。" }]],
  ["彼女ほど親切な人はいない。", [{ de: "No one is kinder than her.", jp: "彼女ほど親切な人はいない。" }]],
  ["この単語を辞書で調べた。", [{ de: "I looked up this word.", jp: "この単語を辞書で調べた。" }]],
  ["紙に書いてもらえますか？", [{ de: "Could you write it down?", jp: "紙に書いてもらえますか？" }]],
  ["電気を消し忘れた。", [{ de: "I left the lights on.", jp: "電気を消し忘れた。" }]],
  ["祖父から時計をもらった。", [{ de: "I got a watch from grandpa.", jp: "祖父から時計をもらった。" }]],
  ["お腹いっぱいで食べられない。", [{ de: "I'm too full to eat more.", jp: "お腹いっぱいで食べられない。" }]],
  ["アレルギーがあるので控えています。", [{ de: "I avoid it because of allergies.", jp: "アレルギーがあるので控えています。" }]],
  ["熱があるので学校を休みます。", [{ de: "I'm staying home with a fever.", jp: "熱があるので学校を休みます。" }]],
  ["毎日30分歩いています。", [{ de: "I walk thirty minutes daily.", jp: "毎日30分歩いています。" }]],
  ["このシャツは私には大きすぎる。", [{ de: "This shirt's too big on me.", jp: "このシャツは私には大きすぎる。" }]],
  ["写真を撮ってくれませんか？", [{ de: "Could you take a photo?", jp: "写真を撮ってくれませんか？" }]],
  ["地元の人におすすめを聞いた。", [{ de: "I asked a local for tips.", jp: "地元の人におすすめを聞いた。" }]],
  ["渋滞で遅れそうです。", [{ de: "Traffic might make us late.", jp: "渋滞で遅れそうです。" }]],
  ["約束の時間に間に合いそうです。", [{ de: "I think I'll be on time.", jp: "約束の時間に間に合いそうです。" }]],
  ["彼は約束を守る人です。", [{ de: "He always keeps his promises.", jp: "彼は約束を守る人です。" }]],
  [
    "要するに、時間がないということだ。",
    [
      { de: "In short, ---", jp: "要するに" },
      { de: "we don't have enough time.", jp: "時間がない" },
    ],
  ],
  [
    "一方で、メリットもある。",
    [
      { de: "On the other hand, ---", jp: "一方で" },
      { de: "there are benefits too.", jp: "メリットもある" },
    ],
  ],
  [
    "例えば、コストを下げられる。",
    [
      { de: "For example, ---", jp: "例えば" },
      { de: "we can cut costs.", jp: "コストを下げられる" },
    ],
  ],
  [
    "賛成する人挙手してください。",
    [
      { de: "If you agree, ---", jp: "賛成なら" },
      { de: "please raise your hand.", jp: "挙手してください" },
    ],
  ],
  ["举手表决しましょう。", [{ de: "Let's vote on it.", jp: "举手表决しましょう。" }]],
  ["初対面でもすぐ仲良くなれる。", [{ de: "We click even on first meeting.", jp: "初対面でもすぐ仲良くなれる。" }]],
  ["失敗から教訓を得た。", [{ de: "I learned a lesson from failure.", jp: "失敗から教訓を得た。" }]],
  ["将来は教師になりたい。", [{ de: "I want to be a teacher.", jp: "将来は教師になりたい。" }]],
  ["レシピ通りに作ってみた。", [{ de: "I cooked it by the recipe.", jp: "レシピ通りに作ってみた。" }]],
  ["思ったよりおいしくできた。", [{ de: "It turned out tastier than expected.", jp: "思ったよりおいしくできた。" }]],
  ["時間をかけて考えたい。", [{ de: "I'd like time to think.", jp: "時間をかけて考えたい。" }]],
  ["曜日を間違えていた。", [{ de: "I got the weekday wrong.", jp: "曜日を間違えていた。" }]],
  ["お忙しいところ恐れ入ります。", [{ de: "Sorry to bother you.", jp: "お忙しいところ恐れ入ります。" }]],
  ["別メールで詳細を送ります。", [{ de: "I'll send details in another email.", jp: "別メールで詳細を送ります。" }]],
  ["前回のメールの続きです。", [{ de: "This is a follow-up email.", jp: "前回のメールの続きです。" }]],
  ["関係部署に共有しました。", [{ de: "I've shared this with the team.", jp: "関係部署に共有しました。" }]],
  [
    "承認が下り次第、手配します。",
    [
      { de: "We'll arrange it ---", jp: "承認後に手配します" },
      { de: "once it's approved.", jp: "下り次第" },
    ],
  ],
  ["コストを抑える方法を検討します。", [{ de: "We'll look into lowering costs.", jp: "コストを抑える方法を検討します。" }]],
  [
    "数量を増やせば単価を下げられます。",
    [
      { de: "If you increase the quantity, ---", jp: "数量を増やせば" },
      { de: "we can lower the unit price.", jp: "単価を下げられます" },
    ],
  ],
  ["最小ロットは500個です。", [{ de: "The minimum lot is five hundred.", jp: "最小ロットは500個です。" }]],
  ["納期は約3週間です。", [{ de: "Lead time is about three weeks.", jp: "納期は約3週間です。" }]],
  ["早めることは可能でしょうか。", [{ de: "Can we expedite this?", jp: "早めることは可能でしょうか。" }]],
  ["出荷は来月中旬の予定です。", [{ de: "We ship mid next month.", jp: "出荷は来月中旬の予定です。" }]],
  ["港で止まっているようです。", [{ de: "It seems stuck at the port.", jp: "港で止まっているようです。" }]],
  ["書類不備で止まっています。", [{ de: "It's on hold due to paperwork.", jp: "書類不備で止まっています。" }]],
  ["関税は貴社負担でお願いします。", [{ de: "Please cover the import duties.", jp: "関税は貴社負担でお願いします。" }]],
  ["急ぎなので航空便にします。", [{ de: "We'll ship by air; it's urgent.", jp: "急ぎなので航空便にします。" }]],
  ["FCLとLCLどちらがよいですか。", [{ de: "Which is better, FCL or LCL?", jp: "FCLとLCLどちらがよいですか。" }]],
  ["EXWでの見積も可能です。", [{ de: "We can quote EXW as well.", jp: "EXWでの見積も可能です。" }]],
  ["損害があったようです。", [{ de: "There appears to have been damage.", jp: "損害があったようです。" }]],
  ["写真を送っていただけますか。", [{ de: "Could you send us photos?", jp: "写真を送っていただけますか。" }]],
  ["サンプルを無償で送ります。", [{ de: "We'll send a free sample.", jp: "サンプルを無償で送ります。" }]],
  ["価格は月末まで有効です。", [{ de: "This price is valid until month-end.", jp: "価格は月末まで有効です。" }]],
  ["この水準は維持が難しいです。", [{ de: "This level is hard to maintain.", jp: "この水準は維持が難しいです。" }]],
  ["長期契約なら割引可能です。", [{ de: "We can discount for long-term deals.", jp: "長期契約なら割引可能です。" }]],
  ["支払条件は月末締め翌月末払いです。", [{ de: "Payment is net thirty at month-end.", jp: "支払条件は月末締め翌月末払いです。" }]],
  ["信用状での取引は可能です。", [{ de: "We accept payment by L/C.", jp: "信用状での取引は可能です。" }]],
  ["新規取引のため書類が必要です。", [{ de: "We need documents for new business.", jp: "新規取引のため書類が必要です。" }]],
  ["競合他社の価格が低いようです。", [{ de: "A competitor's price seems lower.", jp: "競合他社の価格が低いようです。" }]],
  ["付加価値で差別化したいです。", [{ de: "We want to add more value.", jp: "付加価値で差別化したいです。" }]],
  ["来期に持ち越しましょう。", [{ de: "Let's carry this over next term.", jp: "来期に持ち越しましょう。" }]],
  ["一部のみ出荷可能です。", [{ de: "We can ship part of it.", jp: "一部のみ出荷可能です。" }]],
  ["危険物扱いになります。", [{ de: "This will be treated as hazardous.", jp: "危険物扱いになります。" }]],
  ["コンテナのデマレージが発生しています。", [{ de: "Container demurrage fees are adding up.", jp: "コンテナのデマレージが発生しています。" }]],
  ["倉庫保管料がかかり始めました。", [{ de: "Warehouse storage fees have started.", jp: "倉庫保管料がかかり始めました。" }]],
  ["アカウント担当に引き継ぎます。", [{ de: "I'll hand this to account management.", jp: "アカウント担当に引き継ぎます。" }]],
  ["四半期レビューで伺います。", [{ de: "Let's discuss it in QBR.", jp: "四半期レビューで伺います。" }]],
  ["来年度の予測を共有してください。", [{ de: "Please share next year's forecast.", jp: "来年度の予測を共有してください。" }]],
  ["最終判断は来週です。", [{ de: "We'll decide finally next week.", jp: "最終判断は来週です。" }]],
  ["本日は貴重なお時間をありがとうございました。", [{ de: "Thanks for your valuable time today.", jp: "本日は貴重なお時間をありがとうございました。" }]],
  [
    "引き続きよいお取引を。",
    [
      { de: "We look forward to ---", jp: "引き続き" },
      { de: "working with you.", jp: "よいお取引を" },
    ],
  ],
  ["社内MTGのため折り返します。", [{ de: "I'll call back after our meeting.", jp: "社内MTGのため折り返します。" }]],
  ["タイムゾーンの都合で朝枠はいかがですか。", [{ de: "Would a morning slot work?", jp: "タイムゾーンの都合で朝枠はいかがですか。" }]],
  ["次回までに資料を更新します。", [{ de: "I'll update the docs by then.", jp: "次回までに資料を更新します。" }]],
  ["為替の影響を見ておきましょう。", [{ de: "Let's watch the FX impact.", jp: "為替の影響を見ておきましょう。" }]],
  ["為替レートは発注日のレートです。", [{ de: "FX rate is from order date.", jp: "為替レートは発注日のレートです。" }]],
  ["見積と実績に差があります。", [{ de: "Quote and actual differ.", jp: "見積と実績に差があります。" }]],
  ["誤字があったので訂正版を送ります。", [{ de: "I'll send a corrected version.", jp: "誤字があったので訂正版を送ります。" }]],
  ["NDA締結後に詳細を開示します。", [{ de: "We'll share details after the NDA.", jp: "NDA締結後に詳細を開示します。" }]],
  ["サプライチェーンに影響が出ています。", [{ de: "It's affecting our supply chain.", jp: "サプライチェーンに影響が出ています。" }]],
  ["次回更新時に調整させてください。", [{ de: "We'll adjust at renewal.", jp: "次回更新時に調整させてください。" }]],
  ["ただいま電話に出られません。", [{ de: "He's not available to take calls.", jp: "ただいま電話に出られません。" }]],
  ["伝言を承りましょうか。", [{ de: "Should I take a message?", jp: "伝言を承りましょうか。" }]],
  ["折り返しのお電話番号をお願いします。", [{ de: "What's your callback number?", jp: "折り返しのお電話番号をお願いします。" }]],
  ["恐れ入りますが、もう一度ゆっくりお願いします。", [{ de: "Could you speak more slowly?", jp: "恐れ入りますが、もう一度ゆっくりお願いします。" }]],
  ["音声が途切れています。", [{ de: "You're breaking up.", jp: "音声が途切れています。" }]],
  ["国際電話のため少し遅延があります。", [{ de: "This call has a slight delay.", jp: "国際電話のため少し遅延があります。" }]],
  ["担当の者に代わります。", [{ de: "I'll transfer you to my colleague.", jp: "担当の者に代わります。" }]],
  [
    "少しお待ちいただけますか。確認します。",
    [
      { de: "Could you hold on ---?", jp: "少しお待ちください" },
      { de: "I'll check.", jp: "確認します" },
    ],
  ],
  [
    "確認できましたのでお伝えします。",
    [
      { de: "I've confirmed it, ---", jp: "確認できました" },
      { de: "so let me explain.", jp: "お伝えします" },
    ],
  ],
  ["折り返しご連絡させていただきます。", [{ de: "We'll call you back.", jp: "折り返しご連絡させていただきます。" }]],
  ["5分後にかけ直します。", [{ de: "I'll call back in five minutes.", jp: "5分後にかけ直します。" }]],
];

const PARAPHRASE = Object.fromEntries(ROWS);
const outPath = path.join(root, "data/english-quiz-paraphrase.json");
fs.writeFileSync(outPath, JSON.stringify(PARAPHRASE, null, 2) + "\n");
console.log("Wrote", ROWS.length, "entries ->", outPath);