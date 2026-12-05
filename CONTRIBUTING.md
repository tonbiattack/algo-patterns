# コントリビューションガイド

応用アルゴリズム図鑑（Algo Atlas）への参加ありがとうございます。このリポジトリは、アルゴリズムの解法パターンを「図で追える」形でまとめた学習サイトです。教材は 1 ファイル 1 図版で、TypeScript のデータとして持ちます。

参加前に [行動規範](CODE_OF_CONDUCT.md) を確認してください。脆弱性は公開 Issue ではなく [SECURITY.md](SECURITY.md) の手順で報告してください。

## 開発の流れ

```bash
npm install
npm run dev        # 開発サーバ（base は '/'）
npm run check      # ESLint + 型検査 + テスト
npm run build      # 型検査 + 本番ビルド（base '/algo-patterns/'）
npm run test:exec  # TS / Python / Go のコードを実際に実行して出力を照合
npm run test:e2e   # 本番ビルドを Playwright で操作（初回は npm run test:e2e:install）
```

Node.js 22 以上を想定しています。`npm run preview` は production の `base` を適用しないため、サブパス配下のビルドを確認するときは `npx vite preview --base /algo-patterns/` を使います。

1. 作業ブランチを切る（`feat/lesson-xxx`、`fix/player-xxx` など）。
2. 変更を小さく保つ。無関係な整形・リネームを混ぜない。
3. `npm run check` を通す。UI を変えたら 375px 幅でも確認する。
4. 教材を追加したら `npm run test:exec` の対象にできるか検討する（後述）。
5. Pull Request を作る。テンプレートのチェックリストを埋める。

## 教材の構造

`src/lessons/<category>/<id>.ts` に `Lesson` を 1 つ export します。

```ts
import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';

export const example: Lesson = {
  id: 'example',          // URL に使う。変更しない
  plate: 999,             // 図鑑番号。既存番号は振り直さない
  title: '例題',
  pattern: 'Two Pointers',
  category: 'array-string',
  difficulty: 'basic',
  summary: '一覧に出す 1〜2 文。',
  tags: ['配列'],
  problem: '問題文（独自表現）。',
  inputSpec: 'カンマ区切りの整数 | 目標値',
  outputSpec: '条件を満たす添字',
  constraints: ['配列長は 2 以上 12 以下'],
  applicability: ['ソート済みである'],
  counterexamples: ['重複があると添字がずれる'],
  insight: 'なぜ成り立つか。',
  pitfalls: ['境界の扱い'],
  complexity: { time: 'O(n)', space: 'O(1)' },
  defaultInput: '1, 2, 3 | 3',
  presets: [{ label: '基本', input: '1, 2, 3 | 3' }],
  code: {
    ts: '...',
    python: '...',
    go: '...',
  },
  run: () => {
    const trace = new TraceBuilder()
      .push(1, '開始する', { arrays: [arr([1, 2, 3], { pointers: [ptr(0, 'i')] })] }, {
        vars: vars(['i', 0, 'active']),
      })
      .done('3');
    return trace;
  },
  cases: [{ label: '基本', input: '1, 2, 3 | 3', expect: '3' }],
};
```

追加したら `src/lessons/index.ts` の `LESSONS` に import を足します。

## 教材のルール

- **トレースは決定的**にする。同じ入力からは常に同じステップ列を返す。
- **フレームは生成時に値を固定**する。配列・表・Map の参照をそのまま渡すと、後の更新が過去のステップに漏れる（`arr` / `table` / `stack` / `queue` / `bits` / `intervals` は複製する）。
- `Step.line` は TypeScript コードの 1 始まり行番号。図の一手とコードの一行を対応させる。
- `code` は表示専用。実行はしない。TS / Python / Go の 3 言語を必ず用意する。
- 入力の解析は `src/engine/parse.ts` の関数を使い、失敗は `InputError` を日本語で投げる。
- `cases` には境界値（空・1 要素・重複・負数・全部同じ・到達不能など）を必ず含める。
- `expect` は `trace.output` と完全一致させる。
- 問題文・図・コードは自作。他サイトの問題文や解説を転載しない。

### コード実行テストへの追加

`npm run test:exec` は、教材のコードを実際に走らせてトレースの出力と照合します。追加した教材が「数値・真偽値・数値の配列」を返すなら、`scripts/verify-exec.mjs` の `ADAPTERS` に次の形で足せます。

```ts
'lesson-id': {
  fn: 'functionName',                 // TS の関数名（Python は snake_case、Go は camelCase に自動変換）
  args: (raw) => [/* Lesson.run と同じ引数 */],
  expect: (output) => /* trace.output を比較できる値に変換 */,
},
```

複数の解がある問題、区間や経路など複合的な戻り値の問題は、言語間で比較できる正規化を書ける場合だけ追加します。追加したら `npm run test:exec` と `--self-check` を通してください。

## レビューチェックリスト

教材を追加・変更したら、次を確認します。

- [ ] 同じ入力で 2 回実行し、ステップ列と `output` が一致する
- [ ] `defaultInput` とすべての `presets` がエラーにならない
- [ ] すべての `cases` の `expect` が `run` の出力と一致する
- [ ] 境界値（空・1 要素・重複・負数・全部同じ・到達不能）がケースに入っている
- [ ] ステップの `line` が 1 以上、TS コードの行数以下で、内容と合っている
- [ ] 各ステップの `note` だけで「何をしたか」が分かる
- [ ] 適用条件と反例が、問題文と矛盾していない
- [ ] 計算量の表記が実装と合っている（`O(n log n)` など）
- [ ] 3 言語のコードが同じアルゴリズムで、構文として破綻していない
- [ ] 色に依存せず、凡例・ラベル・パターンでも状態が分かる
- [ ] スマートフォン幅（375px）で横スクロールが不要
- [ ] `npm run check` が通る
- [ ] 実行テストの対象にできる場合、`npm run test:exec` が通る

## コードスタイル

- TypeScript は `strict`。`any` を増やさない。
- UI コンポーネントは `src/components/`、画面は `src/pages/`、状態は `src/hooks/` に置く。
- 表示とアルゴリズムを混ぜない。教材側は DOM もタイマーも触らない。
- 色・余白・書体は `src/styles/tokens.css` の変数を使う。生の色値を増やさない。
- コメントは「なぜそうしたか」を書く。コードを読めば分かることを繰り返さない。

## コミットと Pull Request

- コミットは 1 つの意図にまとめる（例: `図版: 括弧の対応を追加`）。
- PR には変更の概要、関連 Issue、確認したことを書く。
- CI（lint・型・テスト・ビルド）が通ってからレビューを依頼する。
- レビューでの指摘には、修正または根拠を返す。

## ライセンス

MIT（[LICENSE](LICENSE)）。教材の文章・図・コードも同じライセンスで公開します。
第三者の文章やコードを持ち込む場合は、出典とライセンスを PR に明記してください。
