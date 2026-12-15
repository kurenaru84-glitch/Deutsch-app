# 英語クイズデッキのスナップショット

| ファイル | 内容 |
|---------|------|
| `words-daily-business-quiz.quiz951.js` | 全文＋ドリル1枚方式（`layout: legacy`）の復元用 |

## いまの方式に戻す

1. `data/english-quiz-build-config.json` の `layout` を `"legacy"` に変更
2. または `node scripts/restore-quiz-deck-snapshot.mjs quiz951`
3. `node scripts/build-english-quiz-deck.mjs`（legacy のときはスナップショットと同じロジックで再生成可）
4. `data/hamaru-build-id.txt` を更新し `index.html` の `hamaru` バージョンも合わせる

## CEFR 分割（現在の既定）

`layout: "cefr_split"`（`b2FirstLevel: 17`）

- **Level 1〜16**: 各文 **全文1問** のみ
- **Level 17〜24**: **チャンク／構文のみ**（全文カードなし、最大2枚/文）