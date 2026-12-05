# 教材ファイルの書き方（サブエージェント向け・2026-12-05）

このリポジトリは「応用アルゴリズム図鑑」— アルゴリズムを 1 ステップずつ図で再生する学習サイト。
教材は 1 ファイル 1 図版で、**TypeScript のトレース実装**と **3 言語のコード文字列**を持つ。

まず次の 3 ファイルを読むこと（必ず実際に読む）:

- `src/lessons/dp-backtracking/climb-stairs.ts` … 最小の完成例（配列 + ポインタ + 変数）
- `src/lessons/array-string/range-sum-query.ts` … 表と累積和の例
- `src/engine/lesson.ts` … `Lesson` 型、カテゴリ、難易度
- `src/engine/kit.ts` … フレーム生成ヘルパー
- `src/engine/parse.ts` … 入力パーサ（エラーメッセージは日本語で返す）

## ファイルの形

```ts
import { TraceBuilder, arr, ptr, vars } from '../../engine/kit';
import { parseNumberList, InputError } from '../../engine/parse';
import type { Lesson } from '../../engine/lesson';

const CODE_TS = `function example(nums: number[]): number {
  let total = 0;
  for (const value of nums) {
    total += value;
  }
  return total;
}`;

const CODE_PY = `def example(nums):
    total = 0
    ...
`;

const CODE_GO = `func example(nums []int) int {
    total := 0
    ...
}`;

export const exampleLesson: Lesson = {
  id: 'example-lesson',       // kebab-case。既存 40 件と重複しないこと
  plate: 41,                  // 指定された番号
  title: '…（20 文字以内）',
  pattern: '… — …（型の名前）',
  category: 'array-string',
  difficulty: 'basic',        // basic | intermediate | advanced
  summary: '…（1 文・40 文字程度）',
  tags: ['…', '…'],
  problem: '…（80〜160 文字。独自の問題文。既存サイトの問題文を写さない）',
  inputSpec: '…',
  outputSpec: '…',
  constraints: ['…', '…'],
  applicability: ['…', '…'],
  counterexamples: ['…', '…'],
  insight: '…（この型が成り立つ理由を 1 文で）',
  pitfalls: ['…', '…'],
  complexity: { time: 'O(n)', space: 'O(1)', note: '…' },
  defaultInput: '1, 2, 3',
  presets: [
    { label: '基本', input: '1, 2, 3' },
    { label: '境界', input: '5' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run(raw) { /* 下記 */ },
  cases: [
    { label: '基本', input: '1, 2, 3', expect: '6' },
    { label: '1 件', input: '5', expect: '5' },
    { label: '…', input: '…', expect: '…' },
  ],
  related: ['climb-stairs'],
};
```

## run() の規約

- 入力は `parse.ts` の関数で検証し、不正なら `throw new InputError('…日本語…')`。
- 実行のたびに `const t = new TraceBuilder();` を作る（グローバル状態を持たない）。
- 各ステップで `t.push(line, note, frame, { vars: [...], detail: '…' })`。
  - `line` は **CODE_TS の 1 始まりの行番号**。空行・コメント行・閉じ括弧だけの行は指さない。
  - `note` は日本語 1 文。
  - `frame` は `{ arrays: [...], table: ..., lists: ..., maps: ..., graph: ..., tree: ..., intervals: ..., bits: ..., caption: '…' }` の任意の組み合わせ。
- 最後に `t.done('出力文字列')` を返す。**cases の expect はこの出力文字列と完全一致**させる。
- フレームはキットの `arr()` / `table()` / `stack()` / `queue()` / `mapOf()` / `bits()` / `intervals()` / `buildGraph()` / `buildTree()` で作る。**素の配列を後から書き換えてもフレームは変わらない**（キットが複製する）ので、状態を更新したら新しいフレームを作る。
- ポインタ・範囲・マークの色は 5 種類（active=操作中, compare=比較, done=確定, warn=違反, muted=範囲外）。意味と一致させる。

## 3 言語コードの規約

- 3 言語は**同じアルゴリズム**。戻り値の型も揃える（数値 / 文字列 / 配列 / 入れ子配列 / bool）。
- 関数名は **TypeScript と同じ綴り**（例 `twoSum`）。Python はハーネスが自動で snake_case（`two_sum`）に変換するので、Python 側は snake_case で定義する。Go は TS と同じ名前（`func twoSum`）で定義する。
- 先頭の import は書いてよい（Go は `import "sort"` など。ハーネスが重複を避ける）。
- 末尾に使用例（`print(...)` など）を書かない。Go はトップレベル式を書かない。
- コードは 8〜30 行程度。実装が長すぎる場合は可視化に必要な最小版にしてよいが、3 言語で同じ結果を返すこと。

## 実行テスト用アダプタ（必須）

`scripts/exec-adapters/batch-<X>.mjs` に、担当教材のエントリを追加する（ファイルが無ければ新規作成）。

```js
export default {
  'example-lesson': {
    fn: 'example', // TS の関数名（Go も同じ名前）
    args: (raw) => [raw.split(',').map(Number)], // 教材の入力 → 引数配列
    expect: (output) => Number(output),           // t.done の出力 → 比較できる値
    normalize: (value) => value ?? [],            // 実行結果の正規化（不要なら省略）
  },
};
```

- `args` は入力文字列を関数の引数配列に変換する。`|` 区切りの入力は分割する。
- 実行結果と `expect(...)` を `JSON.stringify` で比較する。順序が固定でない結果（集合など）は、出力側をソートした配列に変換して比較する。
- 状態を持つクラス・TreeNode・Map を引数に取る教材は、アダプタを書かずに `scripts/exec-adapters/skipped.mjs` へ**理由を書いて**追加する（勝手に理由を省かない）。
- **新しい教材には必ずアダプタか skipped の理由を付ける**（`npm run test:exec` が漏れを検出して失敗する）。

## 品質チェック（提出前に自分で確認）

1. `npx tsc --noEmit` が通る（型エラーを残さない）。
2. `npx vitest run src/lessons/lessons.test.ts` が通る（ケースの expect と run の出力が一致、step.line が範囲内）。
3. `node scripts/verify-exec.mjs --only=<id>` が 3 言語すべて一致。
4. 問題文・例・図は**自分で書く**（既存サイト・書籍からの転載をしない）。
5. 境界値（空・1 件・最大・重複・負数）を cases に 1 つ以上入れる。

## 注意

- 既存ファイルは変更しない（自分の担当ファイルとアダプタだけ）。
- レジストリ `src/lessons/index.ts` は変更しない（メインがまとめて追加する）。
- 1 ファイルずつ書き、最後にまとめて動作確認する。
