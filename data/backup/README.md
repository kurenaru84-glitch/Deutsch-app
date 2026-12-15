# 英語クイズデッキのバックアップ

| ファイル | 内容 |
|---------|------|
| `words-daily-business-quiz.quiz951.js` | 旧方式（全文＋ドリル） |

## 現在（v6・chunk_only）

- **4択クイズ**: 3語以上の**実用チャンクだけ**（`---` 穴埋めなし）
- **全文・長文**: 📖 文章モード / ⚡ スーパー記憶のみ（`sentences-daily-business.js`）
- 再生成: `node scripts/build-english-quiz-deck.mjs`
- 設定: `data/english-quiz-build-config.json`（`layout: chunk_only`）
- 手直しチャンク: `data/english-chunk-quiz-overrides.json`

## 旧クイズに戻す

`node scripts/restore-quiz-deck-snapshot.mjs quiz951` のあとデプロイ。
または `english-quiz-build-config.json` で過去の `layout` を復元してからビルド（`quiz951` 以前のスクリプトは git 履歴参照）。