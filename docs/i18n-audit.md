# 英語教材の監査（#60）

最終更新: 2026-12-13

## 結論

- 全 198 教材の**構造**（訳の有無・数値の一致・配列の対応・ステップ網羅）は自動監査で確認した。**3 件の日本語残存を検出して修正済み**
- **意味の正しさのネイティブレビューは未実施**。以下は機械的に確かめられる範囲と、人が見るべき残りの切り分け

## 自動監査（CI で実行）

`npm run i18n:audit`（`scripts/i18n-audit.mts`）:

| 検査 | 内容 |
| --- | --- |
| 訳の有無 | 156 教材の title / summary / problem / insight が空でない |
| 日本語の残存 | 上記と制約・適用条件・反例・落とし穴・ステップ本文にかな・漢字がない |
| 数値の一致 | 原文と英訳の 2 桁以上の数字の集合が同じ（計算量・制約・件数） |
| 配列の対応 | constraints / applicability / counterexamples / pitfalls の要素数が原文と同じ |
| ステップ網羅 | 全プリセット・全ケースを実行して現れるステップ本文 7,318 件すべてに訳がある |

結果: `198 教材 / 1,584 項目 / 7,318 ステップ` で OK。

検出して直したもの:

- `topological-sort` — problem と反例の説明に「閉路あり」が残っていた → `cycle detected`
- `kruskal` — problem に「非連結」が残っていた → `disconnected`

## 意味の監査（どこまでやったか）

開発中に次の教材は原文と英訳を並べて確認した（タイトル・要約・制約・計算量・ステップの言い回し）。

- `two-sum`, `binary-search-bound`, `sliding-window-max`, `knapsack`, `dijkstra`, `lru-cache`, `n-queens`, `topological-sort`, `kruskal`, `edit-distance`

確認した観点: 制約の向き（以上・以下）、最悪／平均／償却の区別、反例が「なぜ前提を壊すか」、計算量の表記、愚直解との対比。

## 未実施・残るリスク

- **英語ネイティブによる読み直しはしていない**。語順・冠詞・用語の好み（`queue` と `deque`、`path` と `route` など）は保証しない
- コード内コメントと作例の期待値（`グループ 2` など）は意図的に日本語のまま（教材コードの正本を変えないため）
- クイズの選択肢は型名・計算量の用語を中心に訳しており、長文の解説文は UI 辞書側で英語化している

## 再現方法

```powershell
npm run i18n:coverage   # 全文の網羅と数値
npm run i18n:audit      # 構造監査（本ファイルの表）
npm run test            # 辞書キー・教材 ID の一致
npx playwright test e2e/language.spec.ts e2e/seo.spec.ts
```
