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

- **動く図版（全 40 枚）** — 配列・ポインタ・窓・スタック・キュー・Map・木・グラフ・DP 表・ビットを、状態に応じて描き分けます。
- **トレース再生** — 1 ステップずつ進む／戻る、再生・停止、速度切替、シーク、先頭へ戻す。停止時はタイマーを必ず破棄します。
- **コード同期** — TypeScript / Python / Go を切り替え。TypeScript では実行中の行を強調し、コピーもできます。
- **入力の編集** — 図版ごとの形式で入力を書き換え、プリセットや境界値ケースをその場で試せます。任意コードの実行はしません。
- **解法選択クイズ** — 問題文の特徴から型を選ぶ 15 問。複数の型が成立する条件も解説します。
- **学習ロードマップ** — 走査 → 探索 → 構造 → 全探索/DP → ビットの順に、読了状況をブラウザに記録します。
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

学習状態（読了した図版・クイズの成績）は `localStorage` にだけ保存されます。サーバーには送信しません。ブラウザの設定や、ロードマップページの「学習の記録をリセット」で消去できます。

## 収録している図版

全 40 枚を 5 カテゴリに分けています。番号は図鑑の収蔵番号で、既存の番号は振り直しません。

| カテゴリ | 枚数 | 主な型 |
| --- | ---: | --- |
| 配列・文字列 | 9 | Hash Map、Two Pointers、Sliding Window、Prefix Sum、Prefix / Suffix |
| 探索・区間 | 9 | Binary Search、Monotonic Stack、Heap、Sort + Sweep、Greedy、Stack |
| グラフ・木 | 7 | BFS / DFS、Topological Sort、Union Find、Trie、Dijkstra |
| 全探索・DP | 8 | Backtracking、1 次元 DP、ナップサック、LCS、LIS、Coin Change |
| ビット演算 | 2 | XOR、Bitmask、Bit DP |

<details>
<summary>40 枚の一覧を開く</summary>

| 番号 | タイトル | 型 | カテゴリ | 難易度 |
| --- | --- | --- | --- | --- |
| 001 | Two Sum — 補数で探す | Hash Map | 配列・文字列 | 初級 |
| 002 | 最頻値の探索 | Hash Map 集計 | 配列・文字列 | 初級 |
| 003 | ソート済み配列の 2 数 | Two Pointers | 配列・文字列 | 初級 |
| 004 | 回文の判定 | Two Pointers | 配列・文字列 | 初級 |
| 005 | 固定長の窓の最大和 | Sliding Window | 配列・文字列 | 初級 |
| 006 | 重複なしの最長部分文字列 | Sliding Window | 配列・文字列 | 中級 |
| 007 | 区間和の前計算 | Prefix Sum | 配列・文字列 | 初級 |
| 008 | 和が k の連続部分配列 | Prefix Sum + Map | 配列・文字列 | 中級 |
| 009 | 境界を探す二分探索 | Binary Search | 探索・区間 | 初級 |
| 010 | 回転した配列の探索 | Binary Search（変形） | 探索・区間 | 中級 |
| 011 | 答えを二分探索する | Binary Search on Answer | 探索・区間 | 応用 |
| 012 | 次に大きい要素 | Monotonic Stack | 探索・区間 | 中級 |
| 013 | ヒストグラムの最大長方形 | Monotonic Stack | 探索・区間 | 応用 |
| 014 | 頻度上位 k 件 | Hash Map + Heap | 探索・区間 | 中級 |
| 015 | ストリームの中央値 | Two Heaps | 探索・区間 | 応用 |
| 016 | 区間の併合 | Sort + Sweep | 探索・区間 | 中級 |
| 017 | 重ならない区間の最大選択 | Greedy（終了時刻順） | 探索・区間 | 中級 |
| 018 | 連結成分を数える | BFS / DFS | グラフ・木 | 初級 |
| 019 | 重みなし最短経路 | BFS | グラフ・木 | 中級 |
| 020 | 依存関係の順序 | Topological Sort | グラフ・木 | 中級 |
| 021 | Union Find | Union Find | グラフ・木 | 応用 |
| 022 | 木の深さ優先探索 | DFS（再帰） | グラフ・木 | 初級 |
| 023 | レベルの順にたどる | BFS（キュー） | グラフ・木 | 初級 |
| 024 | Trie と前方一致 | Trie | グラフ・木 | 応用 |
| 025 | 部分集合の列挙 | Backtracking | 全探索・DP | 初級 |
| 026 | 順列の列挙 | Backtracking | 全探索・DP | 中級 |
| 027 | 組み合わせの列挙 | Backtracking | 全探索・DP | 中級 |
| 028 | 和が目標値の組み合わせ | Backtracking（再利用可） | 全探索・DP | 応用 |
| 029 | 階段の上り方 | DP（1 次元） | 全探索・DP | 初級 |
| 030 | 0-1 ナップサック | DP（容量） | 全探索・DP | 中級 |
| 031 | 最長共通部分列 | DP（2 次元） | 全探索・DP | 中級 |
| 032 | 最長増加部分列 | DP（O(n²)） | 全探索・DP | 中級 |
| 033 | 1 度だけ現れる数 | XOR | ビット演算 | 初級 |
| 034 | ビットマスクで部分集合 | Bitmask | ビット演算 | 応用 |
| 035 | 自分以外の積 | Prefix / Suffix | 配列・文字列 | 中級 |
| 036 | 括弧の対応 | Stack | 探索・区間 | 初級 |
| 037 | 重みつき最短経路 | Dijkstra | グラフ・木 | 応用 |
| 038 | 最小枚数の硬貨 | DP（1 次元） | 全探索・DP | 中級 |
| 039 | 隣り合わない家の選択 | DP（直前 2 状態） | 全探索・DP | 初級 |
| 040 | ビットの数え上げ | Bit DP | ビット演算 | 中級 |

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

## 品質保証

| ゲート | 内容 | 実行場所 |
| --- | --- | --- |
| テスト | Vitest。全 40 図版の既定入力・プリセット・境界値ケースを実行して期待値と照合する | `npm run test` / CI |
| 実行テスト | 教材コードを TS / Python / Go の実処理系で実行し、戻り値をトレースの出力と照合する（27 図版・369 組み合わせ） | `npm run test:exec` / CI |
| E2E | Playwright で本番ビルドを実際のブラウザで操作する（ページ遷移・キーボード・再生・クイズ） | `npm run test:e2e` / CI |
| アクセシビリティ | axe で主要 5 ページの serious / critical 違反が 0 件であること | `npm run test:e2e` / CI |
| 性能 | ホームの描画と 1 ステップの再描画が予算内であること（[実測値](docs/PERF.md)） | `npm run test:e2e` / CI |
| 型検査 | 教材データ・UI・トレースの型整合性 | `npm run typecheck` / CI |
| Lint | ESLint（TypeScript・React Hooks） | `npm run lint` / CI |
| ビルド | GitHub Pages のサブパスで出力できること | `npm run build` / CI |
| スニペット検証 | TS / Python / Go の 120 スニペットが構文として通ること（開発時のスクリプト） | ローカル |
| デプロイ | `main` への push で、CI 成功時のみ GitHub Pages へ公開 | GitHub Actions |

テストは「図の見た目」ではなく、**入力から出力までの振る舞い**を固定します。レビューで見つけた指摘と対応は [docs/REVIEW.md](docs/REVIEW.md)、性能と 100 枚へ向けた備えは [docs/PERF.md](docs/PERF.md) にまとめています。同じ入力から同じステップ列が返ること、`Step.line` がコードの行数に収まること、レイヤーが過去のフレームを書き換えないことを検査しています。

### コードの実行テスト

`npm run test:exec` は、各図版の `code.ts` に載っているコードを**そのまま**実行して、図の出力と一致するかを確かめます。Node.js（TypeScript を型だけ落として実行）、Python、Go の 3 言語を対象にしています。

すべての図版にアダプタがあるわけではありません。次の 13 図版は、戻り値が「区間の配列」「経路の文字列」「表のセル集合」といった複合的な形で、言語間の比較に専用の正規化が必要なため、現時点では対象外です。トレースのテストとは別に、コードの検証を追加するときは `scripts/verify-exec.mjs` の `ADAPTERS` に変換関数を足してください。

| 対象外の図版 | 理由 |
| --- | --- |
| 区間和・区間マージ・区間スケジューリング | 出力が区間の集合で、言語ごとの表現が異なる |
| 中央値ストリーム | 各ステップの中央値の並びを返すため、戻り値の正規化が必要 |
| トポロジカルソート | 複数解があり、辞書順の一致だけでは正しさを判定できない |
| 木の走査（DFS・レベル順） | 出力が入れ子の配列で、言語間の形が揃わない |
| 部分集合・順列・組み合わせ・組み合わせ合計 | 解の列挙順が言語の実装に依存する |
| ビットマスクの部分集合 | 出力がマスクの十進表記で、要素列への変換が要る |
| ダイクストラ | 出力が頂点と距離の対応表で、比較用の正規化が要る |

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
├── pages/           ホーム・図鑑・教材・クイズ・ロードマップ
├── hooks/           再生・テーマ・学習状態
├── styles/          トークン、ベース、レイアウト、可視化
└── data/quiz.ts     クイズ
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

- [x] 40 図版・5 カテゴリ・3 言語のコード表示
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
