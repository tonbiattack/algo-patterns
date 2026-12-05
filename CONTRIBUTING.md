# 教材の追加とレビュー

このリポジトリは、アルゴリズムの解法パターンを「図で追える」形でまとめた図鑑です。
教材は 1 ファイル 1 図版で、TypeScript のデータとして持ちます。

## 開発

```bash
npm install
npm run dev        # http://localhost:5173/algo-patterns/ ではなく /（dev は base '/'）
npm run check      # lint + 型 + テスト
npm run build      # 型 + 本番ビルド（base '/algo-patterns/'）
```

Node.js 22 以上を想定しています。

## 教材の構造

`src/lessons/<category>/<id>.ts` に `Lesson` を 1 つ export します。

```ts
import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseInteger, parseNumberList } from '../../engine/parse';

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
- `Step.line` は TypeScript コードの 1 始まり行番号。図の一手とコードの一行を対応させる。
- `code` は表示専用。実行はしない。TS / Python / Go の 3 言語を必ず用意する。
- 入力の解析は `src/engine/parse.ts` の関数を使い、失敗は `InputError` を日本語で投げる。
- `cases` には境界値（空・1 要素・重複・負数・全部同じ・到達不能など）を必ず含める。
- `expect` は `trace.output` と完全一致させる。
- 問題文・図・コードは自作。他サイトの問題文や解説を転載しない。

## レビューチェックリスト

教材を追加・変更したら、次を確認します。

- [ ] 同じ入力で 2 回実行し、ステップ列と `output` が一致する
- [ ] `defaultInput` とすべての `presets` がエラーにならない
- [ ] すべての `cases` の `expect` が `run` の出力と一致する
- [ ] 境界値（空・1 要素・重複・負数・全部同じ）がケースに入っている
- [ ] ステップの `line` が 1 以上、TS コードの行数以下で、内容と合っている
- [ ] 各ステップの `note` だけで「何をしたか」が分かる
- [ ] 適用条件と反例が、問題文と矛盾していない
- [ ] 計算量の表記が実装と合っている（`O(n log n)` など）
- [ ] 3 言語のコードが同じアルゴリズムで、構文として破綻していない
- [ ] 色に依存せず、凡例・ラベル・パターンでも状態が分かる
- [ ] スマートフォン幅（375px）で横スクロールが不要
- [ ] `npm run check` が通る

## ライセンス

MIT（`LICENSE`）。教材の文章・図・コードも同じライセンスで公開します。
第三者の文章やコードを持ち込む場合は、出典とライセンスを PR に明記してください。
