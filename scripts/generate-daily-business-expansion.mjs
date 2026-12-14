/**
 * Appends ~300 new daily/business sentences (no duplicate Japanese prompts).
 * Run from 予備版: node scripts/generate-daily-business-expansion.mjs
 */
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const mainCsv = path.join(root, "data/english-daily-business-sentences.csv");

/** @type {{ jp: string, chunks: string }[]} */
const DAILY = [
  { jp: "私は猫が大好きです。", chunks: "I love / cats." },
  { jp: "彼女はピアノを弾くのが上手です。", chunks: "She is good / at playing / the piano." },
  { jp: "昨日、友達と映画を見に行きました。", chunks: "Yesterday, / I went / to see a movie / with a friend." },
  { jp: "来年、大学を卒業する予定です。", chunks: "I'm planning / to graduate / from college / next year." },
  { jp: "この本はとても面白いです。", chunks: "This book / is very / interesting." },
  { jp: "英語を話すのはまだ下手です。", chunks: "I'm still / not good / at speaking English." },
  { jp: "もっと練習すれば上手になるでしょう。", chunks: "If you practice more, / you'll get / better." },
  { jp: "彼はいつも遅刻します。", chunks: "He is / always late." },
  { jp: "静かにしてください。", chunks: "Please / be quiet." },
  { jp: "ここで写真を撮ってもいいですか？", chunks: "Is it okay / to take pictures / here?" },
  { jp: "切符を2枚ください。", chunks: "Two tickets, / please." },
  { jp: "次の駅で降ります。", chunks: "I'll get off / at the next station." },
  { jp: "このバスは空港に行きますか？", chunks: "Does this bus / go to / the airport?" },
  { jp: "座席はまだ空いていますか？", chunks: "Are there any seats / still available?" },
  { jp: "荷物が重すぎて持てません。", chunks: "My luggage / is too heavy / to carry." },
  { jp: "母は毎日料理を作ってくれます。", chunks: "My mother / cooks for us / every day." },
  { jp: "弟はサッカー部に入っています。", chunks: "My younger brother / is on / the soccer team." },
  { jp: "夏休みは海に行きたいです。", chunks: "I want to go / to the beach / this summer." },
  { jp: "冬はスキーが楽しみです。", chunks: "I look forward to / skiing / in winter." },
  { jp: "音楽を聞きながら勉強します。", chunks: "I study / while listening / to music." },
  { jp: "彼は冗談が好きです。", chunks: "He likes / telling jokes." },
  { jp: "私は人前で話すのが苦手です。", chunks: "I'm not comfortable / speaking / in public." },
  { jp: "努力すれば夢は叶うと信じています。", chunks: "I believe / dreams come true / if you work hard." },
  { jp: "環境を守ることは大切です。", chunks: "It's important / to protect / the environment." },
  { jp: "ごみを捨てる場所はどこですか？", chunks: "Where can I / throw this away?" },
  { jp: "リサイクルに協力しましょう。", chunks: "Let's help / with recycling." },
  { jp: "彼女は笑顔が素敵です。", chunks: "She has / a lovely smile." },
  { jp: "昨日の試合は引き分けでした。", chunks: "Yesterday's game / ended in / a tie." },
  { jp: "私たちのチームが勝ちました。", chunks: "Our team / won." },
  { jp: "負けても次は頑張ろう。", chunks: "Even if we lose, / let's try harder / next time." },
  { jp: "諦めないで。", chunks: "Don't / give up." },
  { jp: "そのまま続けて。", chunks: "Keep / going." },
  { jp: "気をつけてね。", chunks: "Take / care." },
  { jp: "道中気をつけて。", chunks: "Drive / safely." },
  { jp: "急いで！電車が来るよ。", chunks: "Hurry up! / The train / is coming." },
  { jp: "落ち着いて深呼吸して。", chunks: "Calm down / and take / a deep breath." },
  { jp: "ちょっと手伝ってくれない？", chunks: "Could you / give me a hand?" },
  { jp: "私がやっておくよ。", chunks: "I'll take care of / it." },
  { jp: "それ、任せて。", chunks: "Leave it / to me." },
  { jp: "時間がなくなってきた。", chunks: "We're running / out of time." },
  { jp: "牛乳が切れている。", chunks: "We've run / out of milk." },
  { jp: "駅まで車で送ってあげる。", chunks: "I'll drive you / to the station." },
  { jp: "荷物を車に積んだ。", chunks: "I loaded / the luggage / into the car." },
  { jp: "彼を空港まで見送った。", chunks: "I saw him off / at the airport." },
  { jp: "子供の頃はよくこの公園で遊んだ。", chunks: "When I was a child, / I often played / in this park." },
  { jp: "もし明日晴れたら、ピクニックに行こう。", chunks: "If it's sunny tomorrow, / let's go / on a picnic." },
  { jp: "雨が降ったら、家にいよう。", chunks: "If it rains, / let's stay / home." },
  { jp: "彼に会ったことがありますか？", chunks: "Have you ever / met him?" },
  { jp: "私は一度も海外に行ったことがありません。", chunks: "I've never / been abroad." },
  { jp: "この映画をもう見ましたか？", chunks: "Have you seen / this movie / already?" },
  { jp: "まだ宿題を終えていません。", chunks: "I haven't finished / my homework / yet." },
  { jp: "最近、読書にハマっています。", chunks: "I've been / really into reading / lately." },
  { jp: "彼はずっとスマホを見ている。", chunks: "He's been / looking at his phone / the whole time." },
  { jp: "東京は大阪より人が多い。", chunks: "Tokyo has / more people / than Osaka." },
  { jp: "これが一番好きな曲です。", chunks: "This is / my favorite song." },
  { jp: "二人とも来ると思います。", chunks: "I think / both of them / will come." },
  { jp: "どちらを選んでもいいですよ。", chunks: "You can choose / either one." },
  { jp: "どちらの案も良いと思います。", chunks: "I think / both ideas / are good." },
  { jp: "彼女ほど親切な人はいない。", chunks: "No one is / as kind / as she is." },
  { jp: "英語を話せるようになりたい。", chunks: "I want to be able / to speak English." },
  { jp: "日本語を教えてもらえますか？", chunks: "Could you teach me / Japanese?" },
  { jp: "説明してくれてありがとう。", chunks: "Thanks for / explaining that." },
  { jp: "意味がわかりません。", chunks: "I don't understand / the meaning." },
  { jp: "この単語を辞書で調べた。", chunks: "I looked up / this word / in the dictionary." },
  { jp: "スペルを教えてください。", chunks: "How do you spell / that?" },
  { jp: "もう一度ゆっくり話してください。", chunks: "Please speak / more slowly / again." },
  { jp: "紙に書いてもらえますか？", chunks: "Could you write it down / for me?" },
  { jp: "彼の話は信じがたい。", chunks: "His story / is hard / to believe." },
  { jp: "それは聞いたことがある。", chunks: "I've heard / of that." },
  { jp: "それは見たこともない。", chunks: "I've never / seen that / before." },
  { jp: "彼は有名になった。", chunks: "He became / famous." },
  { jp: "部屋をきれいに片付けた。", chunks: "I cleaned up / my room." },
  { jp: "電気を消し忘れた。", chunks: "I forgot / to turn off / the lights." },
  { jp: "鍵を家に忘れてきた。", chunks: "I left my keys / at home." },
  { jp: "財布を落としてしまった。", chunks: "I dropped / my wallet." },
  { jp: "拾ってくれてありがとう。", chunks: "Thank you / for picking it up." },
  { jp: "彼女にプレゼントをあげた。", chunks: "I gave her / a present." },
  { jp: "祖父から時計をもらった。", chunks: "I got a watch / from my grandfather." },
  { jp: "お腹いっぱいで食べられない。", chunks: "I'm too full / to eat / anything else." },
  { jp: "のどが渇いた。", chunks: "I'm / thirsty." },
  { jp: "アレルギーがあるので控えています。", chunks: "I avoid it / because I have / an allergy." },
  { jp: "昨日は風邪をひきました。", chunks: "I caught / a cold / yesterday." },
  { jp: "熱があるので学校を休みます。", chunks: "I have a fever, / so I'll stay / home from school." },
  { jp: "医者に行った方がいいよ。", chunks: "You should / go to a doctor." },
  { jp: "もうだいぶ良くなりました。", chunks: "I'm feeling / much better / now." },
  { jp: "運動すると気分が良くなる。", chunks: "Exercise makes me / feel better." },
  { jp: "毎日30分歩いています。", chunks: "I walk / for thirty minutes / every day." },
  { jp: "彼は背が高い。", chunks: "He is / tall." },
  { jp: "彼女は髪が長い。", chunks: "She has / long hair." },
  { jp: "このシャツは私には大きすぎる。", chunks: "This shirt / is too big / for me." },
  { jp: "試着してもいいですか？", chunks: "May I / try this on?" },
  { jp: "別のサイズはありますか？", chunks: "Do you have / another size?" },
  { jp: "青いのをください。", chunks: "I'll take / the blue one." },
  { jp: "包装お願いします。", chunks: "Gift wrapping, / please." },
  { jp: "レシートをください。", chunks: "Could I have / a receipt?" },
  { jp: "割引はありますか？", chunks: "Is there / a discount?" },
  { jp: "少し高いですね。", chunks: "It's a little / expensive." },
  { jp: "もう少し安くなりませんか？", chunks: "Couldn't you make it / a little cheaper?" },
  { jp: "現金しか持っていません。", chunks: "I only have / cash." },
  { jp: "両替はどこでできますか？", chunks: "Where can I / exchange money?" },
  { jp: "写真を撮ってくれませんか？", chunks: "Could you take / a photo / for us?" },
  { jp: "一緒に写りたいです。", chunks: "I'd like / to be in the photo / with you." },
  { jp: "景色がきれいですね。", chunks: "The view / is beautiful." },
  { jp: "ここは初めてです。", chunks: "This is / my first time / here." },
  { jp: "地元の人におすすめを聞いた。", chunks: "I asked a local / for a recommendation." },
  { jp: "迷子の子供を見つけた。", chunks: "I found / a lost child." },
  { jp: "警察に連絡した。", chunks: "I called / the police." },
  { jp: "道を教えてもらえて助かった。", chunks: "Thanks for / giving me directions." },
  { jp: "右に曲がって二つ目の角です。", chunks: "Turn right / at the second corner." },
  { jp: "このまま直進してください。", chunks: "Go straight / ahead." },
  { jp: "歩いて十分ほどです。", chunks: "It's about / a ten-minute walk." },
  { jp: "タクシーの方が早いよ。", chunks: "A taxi / would be faster." },
  { jp: "渋滞で遅れそうです。", chunks: "We might be late / because of traffic." },
  { jp: "約束の時間に間に合いそうです。", chunks: "I think I'll make it / on time." },
  { jp: "彼は約束を守る人です。", chunks: "He is someone / who keeps his promises." },
  { jp: "嘘をつくのはよくない。", chunks: "It's not good / to tell lies." },
  { jp: "正直に言うと、自信がない。", chunks: "To be honest, / I'm not confident." },
  { jp: "要するに、時間がないということだ。", chunks: "In short, / we don't have / enough time." },
  { jp: "一方で、メリットもある。", chunks: "On the other hand, / there are benefits / too." },
  { jp: "例えば、コストを下げられる。", chunks: "For example, / we can lower / the cost." },
  { jp: "その結果、売上が増えた。", chunks: "As a result, / sales increased." },
  { jp: "だからこそ、準備が大切だ。", chunks: "That's why / preparation / matters." },
  { jp: "彼の意見に賛成できない。", chunks: "I can't agree / with his opinion." },
  { jp: "私としては反対です。", chunks: "As for me, / I'm against it." },
  { jp: "賛成する人挙手してください。", chunks: "If you agree, / please raise / your hand." },
  { jp: "举手表决しましょう。", chunks: "Let's vote / by a show of hands." },
  { jp: "会話を楽しんだ。", chunks: "I enjoyed / the conversation." },
  { jp: "また今度ゆっくり話そう。", chunks: "Let's talk more / another time." },
  { jp: "連絡先を交換しよう。", chunks: "Let's exchange / contact info." },
  { jp: "SNSで繋がっている。", chunks: "We're connected / on social media." },
  { jp: "彼は人見知りだ。", chunks: "He is / shy around people." },
  { jp: "初対面でもすぐ仲良くなれる。", chunks: "I can get along / with new people / quickly." },
  { jp: "性格は正反対だ。", chunks: "Our personalities / are / opposite." },
  { jp: "似ているところもある。", chunks: "We have / some things / in common." },
  { jp: "お互いに学び合える。", chunks: "We can learn / from each other." },
  { jp: "失敗から教訓を得た。", chunks: "I learned a lesson / from my failure." },
  { jp: "チャンスを逃してしまった。", chunks: "I missed / my chance." },
  { jp: "後悔はしていない。", chunks: "I have / no regrets." },
  { jp: "将来は教師になりたい。", chunks: "I want to become / a teacher / in the future." },
  { jp: "留学を考えている。", chunks: "I'm thinking about / studying abroad." },
  { jp: "親は心配している。", chunks: "My parents / are worried." },
  { jp: "一人暮らしを始めた。", chunks: "I started / living on my own." },
  { jp: "家事はまだ慣れない。", chunks: "I'm not used to / housework / yet." },
  { jp: "洗濯物を忘れていた。", chunks: "I forgot / about the laundry." },
  { jp: "スーパーで食材を買った。", chunks: "I bought groceries / at the supermarket." },
  { jp: "レシピ通りに作ってみた。", chunks: "I tried cooking / according to the recipe." },
  { jp: "思ったよりおいしくできた。", chunks: "It turned out / tastier than / I expected." },
  { jp: "塩加減がちょうどよかった。", chunks: "The seasoning / was just right." },
  { jp: "次はあなたの番です。", chunks: "It's your turn / next." },
  { jp: "ルールを守りましょう。", chunks: "Let's follow / the rules." },
  { jp: "公平に決めよう。", chunks: "Let's decide / fairly." },
  { jp: "意見を聞かせてください。", chunks: "Please let me hear / your opinion." },
  { jp: "反対意見も歓迎です。", chunks: "Dissenting opinions / are welcome / too." },
  { jp: "結論を出すのは難しい。", chunks: "It's hard / to reach / a conclusion." },
  { jp: "時間をかけて考えたい。", chunks: "I'd like / to take time / to think." },
  { jp: "今夜は早く寝よう。", chunks: "Let's go to bed / early tonight." },
  { jp: "明日は早起きする。", chunks: "I'll wake up / early / tomorrow." },
  { jp: "夢を見た気がする。", chunks: "I think / I had a dream." },
  { jp: "曜日を間違えていた。", chunks: "I got / the day of the week / wrong." },
];

/** @type {{ jp: string, chunks: string }[]} */
const BUSINESS = [
  { jp: "見積書を添付しました。", chunks: "Please find / the quotation / attached." },
  { jp: "ご検討のほどよろしくお願いいたします。", chunks: "We look forward to / your consideration." },
  { jp: "ご返信をお待ちしております。", chunks: "We await / your reply." },
  { jp: "お忙しいところ恐れ入ります。", chunks: "Sorry to bother you / while you're busy." },
  { jp: "早速のご連絡ありがとうございます。", chunks: "Thank you / for your prompt reply." },
  { jp: "下記の通りご連絡します。", chunks: "Please be advised / as follows." },
  { jp: "別メールで詳細を送ります。", chunks: "I'll send the details / in a separate email." },
  { jp: "件名の案件についてです。", chunks: "This is regarding / the subject matter." },
  { jp: "前回のメールの続きです。", chunks: "This is a follow-up / to my previous email." },
  { jp: "ご要望を承りました。", chunks: "We've received / your request." },
  { jp: "社内で確認してから回答します。", chunks: "I'll respond / after checking / internally." },
  { jp: "関係部署に共有しました。", chunks: "I've shared this / with the relevant department." },
  { jp: "上長の承認が必要です。", chunks: "We need / management approval." },
  { jp: "承認が下り次第、手配します。", chunks: "We'll arrange it / once approval / is granted." },
  { jp: "この条件では難しいです。", chunks: "It's difficult / under these conditions." },
  { jp: "代替案を提案します。", chunks: "I'd like to propose / an alternative." },
  { jp: "コストを抑える方法を検討します。", chunks: "We'll look into / ways to reduce cost." },
  { jp: "数量を増やせば単価を下げられます。", chunks: "If you increase / the quantity, / we can lower the unit price." },
  { jp: "最小ロットは500個です。", chunks: "The minimum order quantity / is five hundred units." },
  { jp: "在庫があります。", chunks: "We have / it in stock." },
  { jp: "在庫切れです。", chunks: "We're / out of stock." },
  { jp: "入荷予定は来週です。", chunks: "We expect / restocking / next week." },
  { jp: "バックオーダーになります。", chunks: "This will be / a back order." },
  { jp: "納期は約3週間です。", chunks: "The lead time / is about / three weeks." },
  { jp: "生産に2週間かかります。", chunks: "Production takes / about two weeks." },
  { jp: "早めることは可能でしょうか。", chunks: "Would it be possible / to expedite / this?" },
  { jp: "出荷は来月中旬の予定です。", chunks: "Shipment is scheduled / for mid / next month." },
  { jp: "本日発送しました。", chunks: "We shipped / today." },
  { jp: "追跡番号をお知らせします。", chunks: "I'll send you / the tracking number." },
  { jp: "配送状況はこちらから確認できます。", chunks: "You can track / the shipment / here." },
  { jp: "到着予定日は金曜日です。", chunks: "The ETA / is Friday." },
  { jp: "遅延が発生しています。", chunks: "There is / a delay." },
  { jp: "港で止まっているようです。", chunks: "It seems to be / held at the port." },
  { jp: "通関手続き中です。", chunks: "It's going through / customs clearance." },
  { jp: "書類不備で止まっています。", chunks: "It's on hold / due to / missing documents." },
  { jp: "インボイスを再送してください。", chunks: "Please resend / the invoice." },
  { jp: "パッキングリストを添付してください。", chunks: "Please attach / the packing list." },
  { jp: "原産地証明が必要です。", chunks: "A certificate of origin / is required." },
  { jp: "関税は貴社負担でお願いします。", chunks: "Please bear / the import duties / on your side." },
  { jp: "通関業者に依頼済みです。", chunks: "We've already engaged / a customs broker." },
  { jp: "フレートフォワーダーと調整中です。", chunks: "We're coordinating / with the freight forwarder." },
  { jp: "船便で送ります。", chunks: "We'll ship / by sea freight." },
  { jp: "急ぎなので航空便にします。", chunks: "Because it's urgent, / we'll use / air freight." },
  { jp: "FCLとLCLどちらがよいですか。", chunks: "Would FCL or LCL / work better / for you?" },
  { jp: "40フィートコンテナ1本です。", chunks: "It's one / 40-foot container." },
  { jp: "積み港は横浜です。", chunks: "The port of loading / is Yokohama." },
  { jp: "揚げ港はロッテルダムです。", chunks: "The port of discharge / is Rotterdam." },
  { jp: "インコタームズはCIFでお願いします。", chunks: "We'd like / CIF Incoterms / please." },
  { jp: "EXWでの見積も可能です。", chunks: "We can also quote / on EXW terms." },
  { jp: "保険は当社で手配します。", chunks: "We'll arrange / the insurance." },
  { jp: "損害があったようです。", chunks: "There appears to have been / some damage." },
  { jp: "写真を送っていただけますか。", chunks: "Could you send / photos / of the damage?" },
  { jp: "クレーム対応いたします。", chunks: "We'll handle / the claim." },
  { jp: "短少がありました。", chunks: "There was / a shortage." },
  { jp: "過剰に届きました。", chunks: "We received / excess quantity." },
  { jp: "返品手続きをお願いします。", chunks: "Please proceed / with the return." },
  { jp: "交換品を手配します。", chunks: "We'll arrange / a replacement." },
  { jp: "品質検査の結果を共有します。", chunks: "We'll share / the quality inspection / results." },
  { jp: "仕様書どおりです。", chunks: "It's in line / with the specification." },
  { jp: "仕様と異なるようです。", chunks: "It seems / different from / the spec." },
  { jp: "サンプルを無償で送ります。", chunks: "We'll send / a sample / free of charge." },
  { jp: "サンプル到着後ご判断ください。", chunks: "Please decide / after the sample / arrives." },
  { jp: "価格は月末まで有効です。", chunks: "This price is valid / until the end / of the month." },
  { jp: "再見積が必要です。", chunks: "We need / to requote." },
  { jp: "相場が上昇しています。", chunks: "Market prices / are rising." },
  { jp: "この水準は維持が難しいです。", chunks: "It's hard to maintain / this price level." },
  { jp: "長期契約なら割引可能です。", chunks: "We can offer a discount / for a long-term contract." },
  { jp: "支払条件は月末締め翌月末払いです。", chunks: "Payment terms are / net thirty days / end of month." },
  { jp: "前払いをお願いできますか。", chunks: "Could we request / advance payment?" },
  { jp: "信用状での取引は可能です。", chunks: "We can trade / under a letter of credit." },
  { jp: "与信審査をお願いします。", chunks: "Please run / a credit check." },
  { jp: "与信枠を超えています。", chunks: "This exceeds / the credit limit." },
  { jp: "新規取引のため書類が必要です。", chunks: "We need documents / for a new account." },
  { jp: "契約書のドラフトを送ります。", chunks: "I'll send / a draft contract." },
  { jp: "法務部でレビュー中です。", chunks: "Legal is / reviewing it." },
  { jp: "条項を修正したいです。", chunks: "We'd like to revise / some clauses." },
  { jp: "双方合意のうえ署名しましょう。", chunks: "Let's sign / once both sides / agree." },
  { jp: "契約期間は1年間です。", chunks: "The contract term / is one year." },
  { jp: "自動更新条項があります。", chunks: "There's an / auto-renewal clause." },
  { jp: "解約通知は30日前です。", chunks: "Cancellation requires / thirty days' notice." },
  { jp: "独占販売は難しいです。", chunks: "Exclusive distribution / would be difficult." },
  { jp: "代理店契約を検討しています。", chunks: "We're considering / a distributor agreement." },
  { jp: "エンドユーザー情報を教えてください。", chunks: "Please share / the end-user information." },
  { jp: "競合他社の価格が低いようです。", chunks: "A competitor / seems to offer / a lower price." },
  { jp: "付加価値で差別化したいです。", chunks: "We want to differentiate / through added value." },
  { jp: "デモを設定しましょう。", chunks: "Let's schedule / a demo." },
  { jp: "技術担当を同席させます。", chunks: "I'll have / our technical team / join." },
  { jp: "要件をもう一度整理しましょう。", chunks: "Let's clarify / the requirements / again." },
  { jp: "スコープが広がっています。", chunks: "The scope / is expanding." },
  { jp: "スコープ内なら対応可能です。", chunks: "We can handle it / within scope." },
  { jp: "別途費用がかかります。", chunks: "This will incur / additional charges." },
  { jp: "見積に含まれていません。", chunks: "It's not included / in the quote." },
  { jp: "オプションとして提案します。", chunks: "We'll propose it / as an option." },
  { jp: "予算の上限を教えてください。", chunks: "Please share / your budget cap." },
  { jp: "稟議を上げています。", chunks: "I'm submitting / an internal approval request." },
  { jp: "稟議が通り次第連絡します。", chunks: "I'll contact you / once it's approved." },
  { jp: "今四半期は予算が厳しいです。", chunks: "Budget is tight / this quarter." },
  { jp: "来期に持ち越しましょう。", chunks: "Let's carry it over / to next term." },
  { jp: "PO番号を教えてください。", chunks: "Please provide / the PO number." },
  { jp: "発注書を受領しました。", chunks: "We've received / your purchase order." },
  { jp: "受注確認書を送ります。", chunks: "We'll send / an order confirmation." },
  { jp: "数量を訂正してください。", chunks: "Please correct / the quantity." },
  { jp: "納入先住所を確認させてください。", chunks: "Let me confirm / the delivery address." },
  { jp: "倉庫Aへ直送でお願いします。", chunks: "Please ship directly / to Warehouse A." },
  { jp: "ピッキングリストを更新しました。", chunks: "We've updated / the picking list." },
  { jp: "在庫を引当てました。", chunks: "We've allocated / the stock." },
  { jp: "一部のみ出荷可能です。", chunks: "We can ship / only part / of the order." },
  { jp: "分割出荷でよろしいですか。", chunks: "Is partial shipment / acceptable?" },
  { jp: "残数は後日出荷します。", chunks: "We'll ship / the balance / later." },
  { jp: "梱包仕様を変更できますか。", chunks: "Can we change / the packing specification?" },
  { jp: "パレット積みで送ります。", chunks: "We'll ship / on pallets." },
  { jp: "重量が制限を超えています。", chunks: "The weight / exceeds / the limit." },
  { jp: "危険物扱いになります。", chunks: "This will be treated / as hazardous goods." },
  { jp: "SDSを添付してください。", chunks: "Please attach / the SDS." },
  { jp: "サクションリストに該当しません。", chunks: "This isn't on / the sanctions list." },
  { jp: "コンプライアンス上問題があります。", chunks: "There's a compliance / issue." },
  { jp: "ルート変更が必要です。", chunks: "We need / to reroute / the shipment." },
  { jp: "コンテナのデマレージが発生しています。", chunks: "Demurrage charges / are accruing / on the container." },
  { jp: "ドレージ費用を確認してください。", chunks: "Please check / the drayage costs." },
  { jp: "倉庫保管料がかかり始めました。", chunks: "Storage fees / have started / at the warehouse." },
  { jp: "通関が通りました。", chunks: "Customs clearance / is complete." },
  { jp: "国内配送に移ります。", chunks: "We'll move on / to domestic delivery." },
  { jp: "配達完了の連絡がありました。", chunks: "We were notified / of delivery completion." },
  { jp: "受取人不在でした。", chunks: "The consignee / was not available." },
  { jp: "再配達を手配します。", chunks: "We'll arrange / redelivery." },
  { jp: "顧客に確認電話をします。", chunks: "I'll call the customer / to confirm." },
  { jp: "アカウント担当に引き継ぎます。", chunks: "I'll hand this over / to your account manager." },
  { jp: "四半期レビューで伺います。", chunks: "We'll discuss this / in the quarterly review." },
  { jp: "来年度の予測を共有してください。", chunks: "Please share / your forecast / for next year." },
  { jp: "需要が伸びています。", chunks: "Demand / is growing." },
  { jp: "注文が鈍っています。", chunks: "Orders / have slowed down." },
  { jp: "キャンペーンを提案します。", chunks: "We'd like to propose / a campaign." },
  { jp: "販促費を検討しましょう。", chunks: "Let's consider / promotional spending." },
  { jp: "マーケと連携します。", chunks: "We'll coordinate / with marketing." },
  { jp: "商談は順調に進んでいます。", chunks: "The deal / is progressing well." },
  { jp: "最終判断は来週です。", chunks: "The final decision / will be / next week." },
  { jp: "稟議材料を準備しています。", chunks: "We're preparing / materials for approval." },
  { jp: "クロージングに向けて動きます。", chunks: "We're moving toward / closing the deal." },
  { jp: "残る懸念点を洗い出しましょう。", chunks: "Let's identify / the remaining concerns." },
  { jp: "価格以外の条件を詰めましょう。", chunks: "Let's finalize / non-price terms." },
  { jp: "長期的なパートナーシップを目指します。", chunks: "We aim for / a long-term partnership." },
  { jp: "相互利益になる案を探しましょう。", chunks: "Let's find a solution / that benefits both sides." },
  { jp: "本日は貴重なお時間をありがとうございました。", chunks: "Thank you / for your valuable time / today." },
  { jp: "引き続きよいお取引を。", chunks: "We look forward to / continuing / our business relationship." },
  { jp: "何かあればいつでもご連絡ください。", chunks: "Please feel free / to contact us / anytime." },
  { jp: "年末年始の休業日をお知らせします。", chunks: "We'll share / our year-end / holiday schedule." },
  { jp: "担当者が変わります。", chunks: "Your point of contact / will change." },
  { jp: "引き継ぎ資料を送付します。", chunks: "I'll send / handover materials." },
  { jp: "引き続き私が窓口です。", chunks: "I'll remain / your main contact." },
  { jp: "社内MTGのため折り返します。", chunks: "I'll call you back / after an internal meeting." },
  { jp: "カレンダー招待を送りました。", chunks: "I've sent / a calendar invite." },
  { jp: "タイムゾーンの都合で朝枠はいかがですか。", chunks: "Would a morning slot / work given / the time difference?" },
  { jp: "議事録を共有します。", chunks: "I'll share / the meeting minutes." },
  { jp: "アクションアイテムは誰担当ですか。", chunks: "Who owns / the action items?" },
  { jp: "次回までに資料を更新します。", chunks: "I'll update / the materials / by next time." },
  { jp: "KPIを確認しましょう。", chunks: "Let's review / the KPIs." },
  { jp: "目標に対して遅れています。", chunks: "We're behind / on our targets." },
  { jp: "挽回策を考えます。", chunks: "We'll think of / a recovery plan." },
  { jp: "成功事例を紹介します。", chunks: "Let me share / a success story." },
  { jp: "他社事例と比較できます。", chunks: "We can compare / with other cases." },
  { jp: "リスクヘッジをお勧めします。", chunks: "We recommend / hedging the risk." },
  { jp: "為替の影響を見ておきましょう。", chunks: "Let's keep an eye on / FX impact." },
  { jp: "ドル建てで請求します。", chunks: "We'll invoice / in US dollars." },
  { jp: "為替レートは発注日のレートです。", chunks: "The FX rate / is the rate / on the order date." },
  { jp: "入金確認しました。", chunks: "We've confirmed / receipt of payment." },
  { jp: "支払いが未着です。", chunks: "Payment / has not arrived / yet." },
  { jp: "リマインドメールを送ってもよいですか。", chunks: "May we send / a payment reminder?" },
  { jp: "請求書を再発行します。", chunks: "We'll reissue / the invoice." },
  { jp: "経理に確認中です。", chunks: "We're checking / with accounting." },
  { jp: "消費税の扱いを確認します。", chunks: "We'll confirm / how VAT / is handled." },
  { jp: "見積と実績に差があります。", chunks: "There's a gap / between the quote / and actuals." },
  { jp: "差異の理由を説明します。", chunks: "I'll explain / the variance." },
  { jp: "次回から改善します。", chunks: "We'll improve / next time." },
  { jp: "プロセスを見直しましょう。", chunks: "Let's review / the process." },
  { jp: "標準化すればミスが減ります。", chunks: "Standardization / will reduce / mistakes." },
  { jp: "チェックリストを使いましょう。", chunks: "Let's use / a checklist." },
  { jp: "ダブルチェックをお願いします。", chunks: "Please double-check / this." },
  { jp: "最終版は添付の通りです。", chunks: "The final version / is attached." },
  { jp: "誤字があったので訂正版を送ります。", chunks: "I'll send a corrected version / due to a typo." },
  { jp: "旧版は破棄してください。", chunks: "Please disregard / the previous version." },
  { jp: "機密扱いでお願いします。", chunks: "Please treat this / as confidential." },
  { jp: "社外秘の情報です。", chunks: "This is / confidential information." },
  { jp: "NDA締結後に詳細を開示します。", chunks: "We'll disclose details / after signing / the NDA." },
  { jp: "サプライチェーンに影響が出ています。", chunks: "There's an impact / on the supply chain." },
  { jp: "代替ルートを確保しました。", chunks: "We've secured / an alternative route." },
  { jp: "原材料が高騰しています。", chunks: "Raw material costs / are surging." },
  { jp: "価格転嫁を検討しています。", chunks: "We're considering / passing on / the cost." },
  { jp: "契約価格は据え置きます。", chunks: "We'll keep / the contract price / unchanged." },
  { jp: "次回更新時に調整させてください。", chunks: "Please allow us / to adjust / at renewal." },
  { jp: "数量予測を更新してください。", chunks: "Please update / your volume forecast." },
  { jp: "生産キャパに限りがあります。", chunks: "Production capacity / is limited." },
  { jp: "優先客向けに枠を確保します。", chunks: "We'll reserve capacity / for priority customers." },
  { jp: "この案件は最優先で進めます。", chunks: "We'll prioritize / this project." },
];

function splitChunkString(s) {
  s = s.trim();
  if (s.includes("|")) return s.split("|").map((c) => c.trim()).filter(Boolean);
  if (s.includes("/")) return s.split(/\s*\/\s*/).map((c) => c.trim()).filter(Boolean);
  return [s];
}

function parseExisting(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const jpSet = new Set();
  for (let i = 1; i < lines.length; i++) {
    const idx = lines[i].indexOf(",");
    if (idx < 0) continue;
    jpSet.add(lines[i].slice(0, idx).trim());
  }
  return jpSet;
}

function toCsvRow(jp, chunks) {
  const esc = jp.includes(",") || jp.includes('"') ? `"${jp.replace(/"/g, '""')}"` : jp;
  return `${esc},${chunks}`;
}

function main() {
  const existingJp = parseExisting(fs.readFileSync(mainCsv, "utf8"));
  const all = [...DAILY, ...BUSINESS];
  const added = [];
  const skippedDup = [];
  const skippedChunk = [];

  for (const item of all) {
    if (existingJp.has(item.jp)) {
      skippedDup.push(item.jp);
      continue;
    }
    const parts = splitChunkString(item.chunks);
    if (parts.length < 2) {
      skippedChunk.push(item.jp);
      continue;
    }
    existingJp.add(item.jp);
    added.push(item);
  }

  if (added.length < 280) {
    console.warn(`Warning: only ${added.length} unique rows (target ~300)`);
  }

  const appendLines = added.map((a) => toCsvRow(a.jp, a.chunks));
  const base = fs.readFileSync(mainCsv, "utf8").replace(/\n?$/, "\n");
  fs.writeFileSync(mainCsv, base + appendLines.join("\n") + "\n");

  console.log(`Added: ${added.length} (daily ${DAILY.length}, business ${BUSINESS.length})`);
  console.log(`Skipped duplicate JP: ${skippedDup.length}`);
  if (skippedChunk.length) console.log(`Skipped bad chunks:`, skippedChunk);

  // Regenerate JS
  const lines = fs.readFileSync(mainCsv, "utf8").split(/\r?\n/).filter((l) => l.trim());
  const sentences = [];
  const words = [];
  for (let i = 1; i < lines.length; i++) {
    const idx = lines[i].indexOf(",");
    const jp = lines[i].slice(0, idx).trim().replace(/^"|"$/g, "");
    const chunkStr = lines[i].slice(idx + 1).trim();
    const chunks = splitChunkString(chunkStr);
    if (chunks.length < 2) continue;
    const full = chunks.join(" ");
    sentences.push({ jp, chunks, full });
    words.push({ de: full, jp });
  }
  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  let sentJs = "window.DAILY_BUSINESS_SENTENCES = [\n";
  for (const s of sentences) {
    sentJs += `    { jp: "${esc(s.jp)}", chunks: ${JSON.stringify(s.chunks)} },\n`;
  }
  sentJs += "];\n";
  let wordJs = "window.DAILY_BUSINESS_PHRASE_WORDS = [\n";
  for (const w of words) {
    wordJs += `  { de: "${esc(w.de)}", jp: "${esc(w.jp)}" },\n`;
  }
  wordJs += "];\n";
  fs.writeFileSync(path.join(root, "sentences-daily-business.js"), sentJs);
  fs.writeFileSync(path.join(root, "words-daily-business.js"), wordJs);
  console.log(`Total in deck: ${sentences.length} sentences`);
  try {
    execSync("node scripts/seed-english-quiz-paraphrase.mjs", { cwd: root, stdio: "inherit" });
    execSync("node scripts/build-english-quiz-deck.mjs", { cwd: root, stdio: "inherit" });
  } catch (e) {
    console.warn("Quiz deck rebuild skipped:", e.message);
  }
}

main();