# 応用アルゴリズム図鑑 / Algo Atlas

[![CI](https://github.com/tonbiattack/algo-patterns/actions/workflows/ci.yml/badge.svg)](https://github.com/tonbiattack/algo-patterns/actions/workflows/ci.yml)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-181717?logo=github)](https://tonbiattack.github.io/algo-patterns/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**解き方を、目で追える図鑑に。**

アルゴリズムの解法パターンを、一手ずつ図で追える日本語の学習サイトです。入力 → 比較 → 更新 → 出力の流れを、コードの行と同期して再生します。ログイン不要、すべてブラウザ内で完結します。

**[公開サイトを開く →](https://tonbiattack.github.io/algo-patterns/)** ／ [English](README.en.md)

![ホーム画面。左に「解き方を、目で追える図鑑に。」の見出し、右に Hash Map の実行トレースと再生コントロール](docs/images/home-light.webp)

## 目次

- [何ができるか](#何ができるか)
- [スクリーンショット](#スクリーンショット)
- [使い方](#使い方)
- [収録している図版](#収録している図版)
- [クイックスタート](#クイックスタート)
- [品質保証](#品質保証)
- [アーキテクチャ](#アーキテクチャ)
- [設計判断](#設計判断)
- [図版を追加する](#図版を追加する)
- [ロードマップ](#ロードマップ)
- [コントリビュート](#コントリビュート)
- [アクセス解析](#アクセス解析)
- [ライセンス](#ライセンス)

## 何ができるか

- **動く図版（全図版）** — 配列・ポインタ・窓・スタック・キュー・Map・木・グラフ・DP 表・ビットを、状態に応じて描き分けます。
- **トレース再生** — 1 ステップずつ進む／戻る、再生・停止、速度切替、シーク、先頭へ戻す。停止時はタイマーを必ず破棄します。
- **コード同期** — TypeScript / Python / Go を切り替え。キーワード・文字列・数値・コメントを色分けし、TypeScript では実行中の行を強調。コピーもできます。
- **NeetCode 150 の順に解く** — 本家のロードマップ順に並べ、各問から対応する図版へ直接飛べます。
- **入力の編集** — 図版ごとの形式で入力を書き換え、プリセットや境界値ケースをその場で試せます。任意コードの実行はしません。
- **解法選択クイズ** — 問題文の特徴から型を選ぶ 15 問。複数の型が成立する条件も解説します。seed を固定すれば同じ出題を再現でき、条件（カテゴリ・難易度・未読のみ）から無限に出題する「ランダム出題」もあります。コードを見て時間・空間計算量を読み、最悪／平均／償却を区別する「計算量クイズ」、トレースの次の一手を当てる「ステップ予測」、要所を隠した「穴埋めクイズ」、前提が崩れる入力を探す「反例探索」、壊れたコードの修正箇所と修正候補を選ぶ「バグ修正チャレンジ」も用意しています。毎日開く「デイリーチャレンジ」（日付から決まる 3 問・連続日数・履歴・未達成でも記録は減らない）もあります。
- **学習ロードマップ** — 走査 → 探索 → 構造 → 全探索/DP → ビットの順に、読了状況をブラウザに記録します。
- **解く前に使う道具** — 条件から解法を絞る「診断」、同じ問題を 2 通りで並べて再生する「比較」、O 記法の増え方を曲線で見る「計算量」、教材どうしの関係をたどる「つながり」。
- **読みやすさ** — レスポンシブ、ダークモード、キーボード操作、`prefers-reduced-motion` 対応。色だけで状態を区別しません。

## スクリーンショット

| 実行トレースとコード同期 | 解法選択クイズ |
| --- | --- |
| ![Dijkstra の図版。グラフ・距離表・TypeScript コードが並び、2 行目が強調されている](docs/images/lesson-dijkstra.webp) | ![クイズ画面。問題文と 4 つの選択肢、進捗 01 / 15](docs/images/quiz-selection.webp) |

## 使い方

1. トップか「図鑑」から図版を選ぶ。
2. 図の下の再生ボタン、または <kbd>←</kbd> <kbd>→</kbd> で一手ずつ進める。
3. 「いま何をしているか」と変数の欄で、比較・更新を確かめる。
4. 右のコードで、強調されている行と図の一手が対応していることを確認する。
5. 入力欄を書き換えるか、境界値ケースの「試す」で挙動を確かめる。

| キー | 動作 |
| --- | --- |
| <kbd>Space</kbd> | 再生／停止 |
| <kbd>←</kbd> <kbd>→</kbd> | 1 ステップ戻る／進む |
| <kbd>Home</kbd> | 先頭へ戻る |

## 解く前に使う道具

問題を前にして「何で解くか」を決めるための 5 つのページがあります。どれもトップの「解く前に使う道具」とフッターから開けます。

| ページ | 何をするか | 例 |
| --- | --- | --- |
| [診断](https://tonbiattack.github.io/algo-patterns/#/diagnose) | データの形・大きさ・並び・連続性などを選ぶと、候補の型と確度、未確認の条件、反例を出す | 「配列・大きい・整列済み・連続」→ 2 ポインタ / 二分探索が上位 |
| [比較](https://tonbiattack.github.io/algo-patterns/#/compare) | 同じ入力で愚直な解と最適な解を並べ、操作回数の差をフレームで確かめる | 2 ポインタ vs ハッシュ、貪欲 vs DP、BFS vs DFS |
| [計算量](https://tonbiattack.github.io/algo-patterns/#/complexity) | O(1)〜O(2ⁿ) の増え方を線形・対数軸で比べ、実測した操作回数と重ねる | 「n=40 で 2ⁿ は現実的か」 |
| [つながり](https://tonbiattack.github.io/algo-patterns/#/map) | 「前提」「応用」「代替」「似ている」で教材をつなぎ、次の 1 枚を選ぶ | 2 数の和 → 3Sum → スライディングウィンドウ |
| [事例](https://tonbiattack.github.io/algo-patterns/#/cases) | パターンが現場でどう使われるかを、課題・制約・採用理由・代替案・計算量・動くコードで並べる | レート制限のスライディングウィンドウ、DB のハッシュ結合 |

いずれも操作回数や確度は「この図鑑の入力規模での目安」です。実行時間そのものではなく、入力に対して何回作業するかを見ています。

誤答は同じ日に、連続正解は 1・3・7・14・30 日後に再出題する「復習ダッシュボード」も用意しています。学習状態（読了した図版・クイズの成績・復習の予定）は `localStorage` にだけ保存されます。サーバーには送信しません。ブラウザの設定や、ロードマップページの「学習の記録をリセット」で消去できます。

## 検索と共有

各図版には、ビルド時に静的 HTML を生成しています。

- `dist/lessons/<id>/index.html` — 教材名・要約・計算量・問題文・要点を含む `<title>`、`description`、canonical、OGP / Twitter Card、JSON-LD（TechArticle）
- `dist/og/lessons/<id>.png` — 1200×630 の OGP 画像（図版番号・パターン名・教材名）
- `dist/sitemap.xml` と `dist/robots.txt` — 全 198 図版の URL

静的 URL を人が開いた場合は、ハッシュルートの図鑑ページへ自動で移ります。`npm run build` の最後に生成し、`npm run seo:check` が「全図版に静的 HTML と OGP 画像があるか」「タイトルが重複していないか」「sitemap に漏れがないか」を CI で確かめます。
## 収録している図版

全図版をカテゴリに分けています。番号は図鑑の収蔵番号で、既存の番号は振り直しません。

| カテゴリ | 枚数 | 主な型 |
| --- | ---: | --- |
| 配列・文字列 | 24 | Hash Map、Two Pointers、Sliding Window、Prefix Sum、Prefix / Suffix |
| 探索・区間 | 15 | Binary Search、Monotonic Stack、Heap、Sort + Sweep、Greedy、Stack |
| グラフ・木 | 28 | BFS / DFS、Topological Sort、Union Find、Trie、Dijkstra |
| 全探索・DP | 23 | Backtracking、1 次元 DP、ナップサック、LCS、LIS、Coin Change |
| ビット演算 | 3 | XOR、Bitmask、Bit DP |
| 数学・数論 | 7 | GCD、拡張 Euclid、篩、冪乗、二項係数（mod）、Catalan、行列累乗 |

<details>
<summary>全図版の一覧を開く（101 番以降は NeetCode 150 対応の追加分）</summary>

| 番号 | タイトル | 型 | カテゴリ | 難易度 |
| --- | --- | --- | --- | --- |
| 001 | 2 数の和を 1 回の走査で見つける | Hash Map — 補数探索 | 配列・文字列 | 初級 |
| 002 | 最頻値を Map で数える | Map — 頻度カウント | 配列・文字列 | 初級 |
| 003 | ソート済み配列の 2 数の和 | Two Pointers — 両端から絞る | 配列・文字列 | 初級 |
| 004 | 回文かどうかを両端から確かめる | Two Pointers — 両端比較 | 配列・文字列 | 初級 |
| 005 | 固定長ウィンドウの最大和 | Sliding Window — 固定長 | 配列・文字列 | 初級 |
| 006 | 重複のない最長部分文字列 | Sliding Window — 可変長 | 配列・文字列 | 中級 |
| 007 | 累積和で区間の和を求める | Prefix Sum — 区間和 | 配列・文字列 | 初級 |
| 008 | 和が k になる連続部分配列の個数 | Prefix Sum + Map — 累積和の頻度 | 配列・文字列 | 中級 |
| 009 | ソート済み配列から目標値を探す | Binary Search — 範囲の半減 | 探索・区間 | 初級 |
| 010 | 回転した配列の探索 | Binary Search（変形） | 探索・区間 | 中級 |
| 011 | 答えを二分探索する | Binary Search on Answer | 探索・区間 | 応用 |
| 012 | 次に大きい要素 | Monotonic Stack | 探索・区間 | 中級 |
| 013 | ヒストグラムの最大長方形 | Monotonic Stack | 探索・区間 | 応用 |
| 014 | 頻度上位 k 件 | Hash Map + Heap | 探索・区間 | 中級 |
| 015 | ストリームの中央値 | Two Heaps | 探索・区間 | 応用 |
| 016 | 区間の併合 | Sort + Sweep | 探索・区間 | 中級 |
| 017 | 重ならない区間の最大選択 | Greedy（終了時刻順） | 探索・区間 | 中級 |
| 018 | 連結成分の数を数える | BFS / DFS — 連結成分 | グラフ・木 | 初級 |
| 019 | 重み無しグラフの最短距離 | BFS — 最短経路（重み無し） | グラフ・木 | 初級 |
| 020 | 依存関係を順序に並べる | トポロジカルソート — Kahn 法 | グラフ・木 | 中級 |
| 021 | Union-Find で連結成分を管理する | Union-Find — 互いに素な集合 | グラフ・木 | 中級 |
| 022 | 木を深さ優先でたどる | 木の再帰 DFS — 行きがけ順 | グラフ・木 | 初級 |
| 023 | 木を階層ごとに走査する | レベル順 BFS — キュー | グラフ・木 | 初級 |
| 024 | Trie で接頭辞を数える | Trie — 接頭辞木 | グラフ・木 | 中級 |
| 025 | 部分集合をすべて列挙する（冪集合） | 反復拡張（冪集合） | 全探索・DP | 初級 |
| 026 | 順列をすべて列挙する | バックトラック（順列） | 全探索・DP | 初級 |
| 027 | 組み合わせをすべて列挙する | バックトラック（組み合わせ） | 全探索・DP | 初級 |
| 028 | 合計が目標になる組み合わせ（重複使用可・枝刈り） | バックトラック（枝刈り） | 全探索・DP | 中級 |
| 029 | 階段の上り方 | DP（1 次元） | 全探索・DP | 初級 |
| 030 | 0-1 ナップサック | DP（容量） | 全探索・DP | 中級 |
| 031 | 最長共通部分列 | DP（2 次元） | 全探索・DP | 中級 |
| 032 | 最長増加部分列 | DP（部分列） | 全探索・DP | 中級 |
| 033 | ただ 1 つの数 | XOR | ビット演算 | 初級 |
| 034 | ビットマスクで部分集合 | ビット全探索 | ビット演算 | 中級 |
| 035 | 自分以外の積を配列で返す | Prefix / Suffix — 前後の積 | 配列・文字列 | 中級 |
| 036 | 括弧の対応をスタックで確かめる | Stack — 後入れ先出し | 探索・区間 | 初級 |
| 037 | 重みつき最短経路を確定させる | Dijkstra — 最小の未確定を選ぶ | グラフ・木 | 応用 |
| 038 | 少ない枚数で金額を作る | DP（1 次元）— 最小枚数 | 全探索・DP | 中級 |
| 039 | 隣り合う家を選ばずに稼ぐ | DP — 直前 2 つの状態 | 全探索・DP | 初級 |
| 040 | 1 の数を 2 進数から数え上げる | Bit DP — 半分に割って足す | ビット演算 | 中級 |
| 041 | 差分配列で区間加算 | Difference Array — 区間加算 | 配列・文字列 | 中級 |
| 042 | 座標圧縮 | Coordinate Compression — 順位付け | 配列・文字列 | 初級 |
| 043 | Kadane 法（最大部分配列和） | Kadane — 連続部分配列の最大和 | 配列・文字列 | 初級 |
| 044 | KMP 法 | KMP — 部分一致テーブルで巻き戻す | 配列・文字列 | 応用 |
| 045 | Z algorithm | Z Algorithm — 先頭一致長の配列 | 配列・文字列 | 応用 |
| 046 | ローリングハッシュ | Rolling Hash — 窓ハッシュの更新 | 配列・文字列 | 中級 |
| 047 | スライディングウィンドウ最大 | 単調 deque | 探索・区間 | 中級 |
| 048 | クイックセレクトで k 番目 | Quickselect — 部分的な分割 | 探索・区間 | 中級 |
| 049 | Fenwick Tree（BIT） | 点更新 + 区間和 | 配列・文字列 | 応用 |
| 050 | セグメント木（区間最大） | 木に区間を担当させる | 探索・区間 | 応用 |
| 051 | Sparse Table で区間最小 | Sparse Table — 区間最小 | 探索・区間 | 中級 |
| 052 | 三分探索で山の頂点を探す | Ternary Search — 単峰最大 | 探索・区間 | 中級 |
| 053 | 2 次元累積和で長方形の和 | Prefix Sum 2D — 長方形和 | 配列・文字列 | 中級 |
| 054 | アナグラムの窓 | Sliding Window — 固定長の文字頻度 | 配列・文字列 | 中級 |
| 055 | アナグラムのグループ化 | Hash Map — 署名でグループ化 | 配列・文字列 | 中級 |
| 056 | 2 つの整列配列の併合 | Two Pointers — 併合 | 配列・文字列 | 初級 |
| 057 | 整列配列の重複除去 | Two Pointers — 読み書きポインタ | 配列・文字列 | 初級 |
| 058 | 配列の右回転 | Reverse — 3 回の反転 | 配列・文字列 | 初級 |
| 059 | 次の順列 | Permutation — ピボットと反転 | 配列・文字列 | 中級 |
| 060 | 過半数要素（Boyer-Moore） | Boyer-Moore — 投票 | 配列・文字列 | 初級 |
| 061 | 0-1 BFS で最短距離 | 0-1 BFS — 重み 0/1 の最短経路 | グラフ・木 | 中級 |
| 062 | Bellman-Ford 法 | Bellman-Ford — 負辺あり最短経路 | グラフ・木 | 中級 |
| 063 | Floyd-Warshall 法 | Floyd-Warshall — 全点対最短経路 | グラフ・木 | 中級 |
| 064 | Prim 法（最小全域木） | Prim 法 — MST（切る辺の最小を足す） | グラフ・木 | 中級 |
| 065 | 最小全域木（Kruskal） | 貪欲 + Union Find | グラフ・木 | 中級 |
| 066 | 強連結成分（Tarjan） | 強連結成分 — Tarjan | グラフ・木 | 応用 |
| 067 | 橋の検出 | 橋の検出 — lowlink | グラフ・木 | 応用 |
| 068 | 関節点の検出 | 関節点 — lowlink | グラフ・木 | 応用 |
| 069 | 二部グラフ判定 | 二部グラフ判定 — BFS 2 彩色 | グラフ・木 | 中級 |
| 070 | 二分累乗法による LCA | LCA — 二分累乗法（Binary Lifting） | グラフ・木 | 応用 |
| 071 | 木の直径を求める | 木の直径 — 2 回 BFS | グラフ・木 | 中級 |
| 072 | Euler Tour で部分木を区間にする | Euler Tour — 入退時刻 | グラフ・木 | 中級 |
| 073 | スイープラインで重なりの最大数を求める | スイープライン — イベント走査 | グラフ・木 | 中級 |
| 074 | 区間被覆（最小本数） | 貪欲法 — 区間被覆 | グラフ・木 | 中級 |
| 075 | 有向グラフの閉路検出 | 有向閉路検出 — 3 色 DFS | グラフ・木 | 中級 |
| 076 | 単語のしりとり最短変形 | 単語ラダー — BFS | グラフ・木 | 中級 |
| 077 | グリッドの島の数 | グリッド BFS — 連結成分 | グラフ・木 | 初級 |
| 078 | DAG の最長経路 | DAG 最長路 — トポロジカル DP | グラフ・木 | 中級 |
| 079 | 多始点 BFS（最も近い水源） | 多始点 BFS — 距離場 | グラフ・木 | 中級 |
| 080 | 明示スタックによる DFS | 反復 DFS — 明示スタック | グラフ・木 | 初級 |
| 081 | 区間 DP（行列連鎖） | DP（区間） | 全探索・DP | 応用 |
| 082 | 木の最大独立集合 | 木 DP | 全探索・DP | 応用 |
| 083 | 巡回セールスマン（ビットDP） | DP（ビットマスク） | 全探索・DP | 応用 |
| 084 | 桁 DP（4 を含まない数） | DP（桁） | 全探索・DP | 応用 |
| 085 | 編集距離 | DP（2 次元） | 全探索・DP | 中級 |
| 086 | N クイーン | バックトラック | 全探索・DP | 中級 |
| 087 | Meet in the Middle | 半分全列挙 | 全探索・DP | 応用 |
| 088 | ユークリッドの互除法 | 数学・数論 | 数学・数論 | 初級 |
| 089 | 拡張ユークリッド互除法（ax+by=gcd） | 数学・数論 | 数学・数論 | 中級 |
| 090 | エラトステネスの篩 | 数学・数論 | 数学・数論 | 初級 |
| 091 | 繰り返し二乗法 | Exponentiation by Squaring — 指数を半分にする | 数学・数論 | 中級 |
| 092 | 二項係数（mod） | Factorial + Fermat inverse — 階乗と逆元 | 数学・数論 | 中級 |
| 093 | カタラン数 | DP — 分割して掛け合わせる | 数学・数論 | 中級 |
| 094 | 行列累乗でフィボナッチ | Matrix Power — 行列を二乗して指数を半分に | 数学・数論 | 応用 |
| 095 | 最長回文部分列 | DP（区間）— 両端から縮める | 全探索・DP | 中級 |
| 096 | 単語分割 | DP（1 次元）— 区切り位置を試す | 全探索・DP | 中級 |
| 097 | 部分集合の等分割 | 0-1 ナップサック DP（到達可能性） | 全探索・DP | 中級 |
| 098 | 格子の経路数 | 2 次元 DP — 上と左から来る | 全探索・DP | 初級 |
| 099 | ジャンプゲーム | 貪欲法 — 到達可能な最遠点を伸ばす | 全探索・DP | 初級 |
| 100 | 格子の最小経路和 | 2 次元 DP — 上か左の小さい方を選ぶ | 全探索・DP | 中級 |

</details>

## クイックスタート

Node.js **22 以上**が必要です。

```bash
npm install
npm run dev      # http://localhost:5173/
npm run check    # ESLint + 型検査 + テスト
npm run build    # 型検査 + 本番ビルド（dist/）
```

`npm run preview` は既定の `base` を適用しないため、サブパス配下の本番ビルドをそのまま確認するときは次のように起動します。

```bash
npx vite preview --base /algo-patterns/
```

| コマンド | 目的 |
| --- | --- |
| `npm run dev` | 開発サーバを起動する（base は `/`） |
| `npm run lint` | ESLint で静的検査する |
| `npm run typecheck` | TypeScript の型検査をする |
| `npm run test` | Vitest でテストを実行する |
| `npm run check` | lint・型・テストをまとめて実行する |
| `npm run build` | 型検査のあと、GitHub Pages 用の `dist/` を作る |
| `npm run preview` | ビルド結果をローカルで確認する |
| `npm run stats` | 図版数・ケース数・実行照合の範囲を数え直し、README と `src/data/verification.ts` を更新する |
| `npm run stats:check` | 上記の生成物が実データと一致するか検査する（CI） |

## 品質保証

図版の正しさは、次の 3 段のゲートで確かめています。数字はすべて実データから生成しており、手で書きません（`npm run stats` で更新、`npm run stats:check` で陳腐化を CI が検出）。

<!-- stats:start -->
| 項目 | 値 |
| --- | ---: |
| 収蔵している図版 | 198 枚 |
| カテゴリ | 6 |
| 境界値・既定入力を含む自動照合ケース | 760 件 |
| プリセット入力 | 583 件 |
| 実行照合している図版（TS / Python / Go） | 198 枚 |
| 実行照合の組み合わせ | 2245 件 |
| 実行照合の対象外（アダプタ未整備） | 0 枚 |
| NeetCode 150 との対応 | 150 問 |
<!-- stats:end -->

| ゲート | 内容 | 実行場所 |
| --- | --- | --- |
| ステップ照合 | 全図版について、既定入力・プリセット・境界値ケースを `run()` に通し、出力と期待値を照合する。あわせて同じ入力から同じステップ列が返ること、`Step.line` がコード行数に収まること、レイヤーが過去のフレームを書き換えないこと、マーカーが実在する行を指すことを検査する | `npm run test` / CI |
| 3 言語の実行照合 | 実行テストの対象図版について、教材に載せた TS / Python / Go のコードをそのまま実行し、戻り値がトレースの出力と一致することを確かめる | `npm run test:exec` / CI |
| E2E・a11y・性能 | Playwright で本番ビルドを操作し、ページ遷移・キーボード・再生・クイズ・axe・描画予算を確認する（[性能の実測値](docs/PERF.md)） | `npm run test:e2e` / CI |

**ステップは、各図版の参照実装を実際に実行して生成しています。** 手書きのステップ定義ではありません。図に載るコードと参照実装は別物なので、両者が一致するかは 3 言語の実行照合で確かめています。いまは全 198 図版が対象で、教材に載せたコードの実行結果が図の出力と一致することを確かめています。

### 図版ごとの検証状態

各図版ページには「検証」バッジを出しています。**境界値照合 + 3 言語の実行一致** が済んでいれば「実行照合済み」、まだなら「境界値照合のみ」と表示します。いまは全図版が実行照合の対象です。全体の内訳と方法はサイトの [`#/verification`](https://tonbiattack.github.io/algo-patterns/#/verification) にまとめています。

### 実行テストの対象外を出さない

`npm run test:exec` は、各図版の `code.ts` に載っているコードを**そのまま**実行して、図の出力と一致するかを確かめます。Node.js（TypeScript を型だけ落として実行）、Python、Go の 3 言語が対象です。

新しい教材を足してアダプタを書かなかった場合、CI は「アダプタ未定義」として失敗します。黙って検証から抜け落ちることはありません。単一の関数呼び出しでは確かめられない教材（循環ポインタ、往復変換、クラスの操作列など）は、`scripts/exec-custom.mjs` と `scripts/exec-adapters/custom.mjs` に専用のドライバを書いて対応します。対象外にする場合は `scripts/exec-adapters/skipped.mjs` に理由を書きます。

## アーキテクチャ

教材（`Lesson`）は「入力文字列を受け取り、完全なフレームの配列を返す関数」だけを持ちます。UI はそのフレームを描くだけで、アルゴリズムの中身を知りません。

```text
src/
├── engine/          型・パーサー・トレースのビルダー（UI から独立）
│   ├── types.ts     Trace / Step / Frame と各レイヤーの型
│   ├── kit.ts       レイヤーのビルダー、グラフ・木のレイアウト、TraceBuilder
│   ├── parse.ts     入力文字列の検証と変換（InputError）
│   └── lesson.ts    Lesson / Category の型とカテゴリ定義
├── lessons/         教材（1 ファイル 1 図版、カテゴリ別）
├── components/      UI（可視化レイヤー、再生、コード、入力）
├── pages/           ホーム・図鑑・教材・クイズ・デイリー・復習・ロードマップ
├── hooks/           再生・テーマ・学習状態
├── styles/          トークン、ベース、レイアウト、可視化
├── data/quiz.ts     クイズ（解法選択）
├── data/random-quiz.ts  ランダム出題の抽選・履歴
├── data/complexity-quiz.ts  計算量クイズ
└── data/daily.ts         デイリーチャレンジの決定的な出題と連続日数
.github/workflows/   lint / 型 / テスト / ビルド → main のみ Pages へ公開
```

```text
入力文字列
   │  parse（InputError）
   ▼
Lesson.run(raw) ──► Trace { steps: Frame[] }
   │
   ▼
Player（再生位置） ──► Stage（Frame を描画） ＋ CodePane（行を強調）
```

## 設計判断

- **トレースは完全なフレームの配列**として持つ。巻き戻しはインデックスを動かすだけで、再生位置がずれない。
- **表示とアルゴリズムを分離**する。教材は `run(raw) => Trace` だけを提供し、DOM もタイマーも触らない。
- **フレームは生成時に値を固定**する。配列や表の参照を共有すると、後の更新が過去のステップに漏れる。
- **教材は TypeScript のデータ**。コード文字列は表示専用で、`eval` や `new Function` は使わない。
- **ルーティングは HashRouter**。GitHub Pages のサブパスでも、図版の直接 URL を開ける。
- **色だけに頼らない**。凡例・ラベル・点線・バッジを併用し、コントラスト比を確保する。
- **行同期は TypeScript を基準**にする。Python / Go は行数が一致しないため、行番号の強調は TS のみ。

## 図版を追加する

1. `src/lessons/<category>/<id>.ts` に `Lesson` を 1 つ作る。
2. `src/lessons/index.ts` の `LESSONS` に import を足す。
3. `npm run check` を通す（ケースの期待値・行番号・決定性が検査されます）。
4. 必要ならクイズ（`src/data/quiz.ts`）と README の一覧を更新する。

`Lesson` の雛形、トレースの作り方、レビューチェックリストは [CONTRIBUTING.md](CONTRIBUTING.md) にまとめています。

## ロードマップ

- [x] 全図版・6 カテゴリ・3 言語のコード表示
- [x] NeetCode 150 のロードマップ（150 問すべてを教材へ接続）
- [x] トレース再生、入力編集、境界値ケース
- [x] 解法選択クイズ 15 問、学習ロードマップ
- [x] GitHub Actions による CI と GitHub Pages 公開
- [ ] Python / Go の行同期（言語ごとの行マップ）
- [ ] 図版のさらなる追加（グラフ・DP の応用）
- [ ] 教材内容の継続的なレビュー

## コントリビュート

Issue・Pull Request を歓迎します。参加前に [CONTRIBUTING.md](CONTRIBUTING.md) と [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) を確認してください。

- バグ報告: [Bug report](https://github.com/tonbiattack/algo-patterns/issues/new?template=bug_report.yml)
- 図版の提案: [Lesson request](https://github.com/tonbiattack/algo-patterns/issues/new?template=lesson_request.yml)
- 脆弱性の報告: [SECURITY.md](SECURITY.md)（公開 Issue には書かないでください）

## アクセス解析

公開サイトは [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) で訪問状況だけを計測しています。

- Cookie を使わず、個人を特定する情報は収集しません。
- 教材の入力内容・コード・学習履歴（`localStorage`）は送信しません。
- 解析用スクリプトは `index.html` の末尾にあり、`data-cf-beacon` のトークンで識別します。別の環境でフォークする場合は、自分の Cloudflare のトークンに置き換えてください。

## ライセンス

[MIT](LICENSE) © 2026 tonbiattack

教材の問題文・図・コードはこのリポジトリで自作したものです。第三者の文章やコードは転載していません。






