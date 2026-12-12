# 英語版と多言語化の基盤

## いまできること

- ヘッダーの **EN / JA** ボタンで表示言語を切り替える。`?lang=en` か `?lang=ja` を付けても同じ状態になる
- 選択は `localStorage` の `algo-atlas:locale` に保存され、再読み込み後も残る
- 切り替えても **URL のハッシュ（教材 ID など）と学習状態は変わらない**
- 英語のときは `<html lang="en">` になり、スクリーンリーダーと検索エンジンに英語として伝わる
- 教材ページは `/<id>/?lang=en` の `hreflang` を静的 HTML に出す（`scripts/seo.mts`）

## 翻訳済みの範囲

| 範囲 | 状態 |
| --- | --- |
| ナビゲーション、フッター、テーマ・言語ボタン、読み込み中 | 英語あり |
| ホーム（見出し・リード・行動ボタン・道具カードの見出し） | 英語あり |
| 図鑑一覧（見出し・検索・件数・空表示） | 英語あり |
| クイズの入口（見出し・リード） | 英語あり |
| 404 | 英語あり |
| 代表 8 教材のタイトルと要約 | 英語あり |
| それ以外の教材のタイトル・要約・手順の説明・コード注釈 | 日本語のまま |

代表 8 教材: `two-sum`, `two-sum-sorted`, `binary-search-bound`, `sliding-window-max`, `knapsack`, `dijkstra`, `lru-cache`, `n-queens`。

## 翻訳の足し方

1. `src/i18n/lessons.en.ts` に `id: { title, summary }` を追加する
2. `src/i18n/i18n.test.ts` が「ID が実在する」「タイトルが日本語と違う」ことを検査する
3. 画面側は `LessonPage` が `L({ ja, en })` で切り替える。新しい UI 文言は `src/i18n/index.ts` の `ja` / `en` の両方にキーを足す
4. `npm run check` の `missingKeys()` テストがキーの欠損を検出する

## 残り 190 教材の進め方

翻訳は**見出しと要約から**始める。手順の説明文は図解と密結合で、直訳すると読みにくいため、次の順で進める。

1. **NeetCode 150 の必修 40 教材** — 英語圏の利用者が最初に開く。タイトル・要約・計算量の 1 文
2. **図鑑の各カテゴリ先頭 3 教材** — カテゴリの入口として使われる
3. **残り** — 要約のみ英語化し、手順は日本語のまま「一部のみ英語」と明示する

品質の担保:

- `missingKeys()` と `LESSON_EN` のテスト
- 英語ページの E2E（`e2e/language.spec.ts`）で、切替後も教材 ID・進捗が保たれること
- 翻訳していないページでは「一部のみ英語」の注記を出す（`lesson.notTranslated`）

## やらないこと

- コードと図のノード名は翻訳しない（実行照合と教材 ID の同一性を保つため）
- 言語ごとに別々の静的ページは作らない（ハッシュルーティング 1 本を維持し、`hreflang` と `?lang` で表現する）

## 実装状況（2026-12-12 追記）

- 英語の教材データは `src/i18n/en/` に 198 件（`src/i18n/en/index.ts` の `EN_LESSONS`）。`npm run i18n:coverage` が欠落を検出する。
- 画面の文言は `src/i18n/index.ts` の辞書と、各データの `*-en.ts`（`cases-en.ts`、`diagnose-en.ts`、`patterns.ts` など）で英語化。コードの識別子・入力・期待値は翻訳しない。
- ビルド時に `/lessons/<id>/`（日本語）と `/en/lessons/<id>/`（英語）の静的 HTML を生成し、`hreflang` と canonical を出し分ける（`scripts/seo.mts`）。
- 教材エクスポートは `npm run export`（日本語）と `npm run export:en`（英語、`dist/export/en/`）。スキーマと教材 ID は共通。
- 英語 README は `README.en.md`。統計は日本語 README と揃え、英語版スクリーンショット（`docs/images/*-en.jpg`）を使う。
- 残る未翻訳はコード内コメントと作例の期待値のみ（教材コードの正本性を優先し、UI 文言は英語化済み）。
