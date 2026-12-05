import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { candidates: number[]; target: number } {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「候補のリスト | 目標値」の形式です（例: 2, 3, 6, 7 | 7）。');
  }
  const candidates = parseNumberList(parts[0], { min: 1, max: 10, name: '候補' });
  // 重複なし昇順にする
  const sorted = [...new Set(candidates)].sort((a, b) => a - b);
  const t = Number(parts[1]);
  if (!Number.isInteger(t)) {
    throw new InputError('目標値は整数で入力してください。');
  }
  if (t < 1) {
    throw new InputError('目標値は 1 以上にしてください。');
  }
  return { candidates: sorted, target: t };
}

function formatResults(results: number[][]): string {
  return results.map((r) => `[${r.join(', ')}]`).join(' ');
}

function run(raw: string): Trace {
  const { candidates, target } = parse(raw);
  const t = new TraceBuilder();
  const result: number[][] = [];
  const current: number[] = [];

  t.push(
    1,
    `候補 [${candidates.join(', ')}] から合計が ${target} になる組み合わせを列挙（同じ候補を繰り返し可）。`,
    {
      arrays: [
        arr(
          candidates.map((v) => v),
          {
            label: 'arr（候補）',
            subLabels: candidates.map(() => ''),
          },
        ),
      ],
    },
    { vars: vars(['candidates', `[${candidates.join(', ')}]`], ['target', target]) },
  );

  function dfs(start: number, remain: number) {
    if (remain === 0) {
      result.push([...current]);
      t.push(
        2,
        `残り 0 になった。組み合わせを記録: [${current.join(', ')}]。`,
        {
          arrays: [
            arr(
              candidates.map((v) => v),
              {
                label: 'arr（候補）',
                marks: candidates.map((v) => (current.includes(v) ? { index: candidates.indexOf(v), tone: 'done' } : { index: candidates.indexOf(v), tone: 'muted' })),
              },
            ),
          ],
        },
        { vars: vars(['current', `[${current.join(', ')}]`], ['remain', 0, 'done']) },
      );
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      const val = candidates[i];
      if (val > remain) {
        t.push(
          3,
          `候補 ${val} は残り ${remain} より大きいので枝刈り（以降も大きい）。`,
          {
            arrays: [
              arr(
                candidates.map((v) => v),
                {
                  label: 'arr（候補）',
                  marks: [{ index: i, tone: 'warn' }],
                  pointers: [ptr(i, `枝刈り:${val}`, 'warn')],
                },
              ),
            ],
          },
          { vars: vars(['i', i], ['val', val], ['remain', remain, 'warn']) },
        );
        break;
      }
      current.push(val);
      t.push(
        4,
        `候補 ${val} を選択。current=[${current.join(', ')}], 残り=${remain - val}。`,
        {
          arrays: [
            arr(
              candidates.map((v) => v),
              {
                label: 'arr（候補）',
                marks: [{ index: i, tone: 'active' }],
                pointers: [ptr(i, `選択:${val}`, 'active')],
              },
            ),
          ],
        },
        { vars: vars(['選択', val], ['current', `[${current.join(', ')}]`], ['remain', remain - val]) },
      );
      dfs(i, remain - val);
      current.pop();
      t.push(
        5,
        `バックトラック: 候補 ${val} を外す。current=[${current.join(', ')}]。`,
        {
          arrays: [
            arr(
              candidates.map((v) => v),
              {
                label: 'arr（候補）',
                marks: [{ index: i, tone: 'warn' }],
                pointers: [ptr(i, `戻す:${val}`, 'warn')],
              },
            ),
          ],
        },
        { vars: vars(['戻した値', val], ['current', `[${current.join(', ')}]`]) },
      );
    }
  }

  t.push(6, 'DFS を開始する。', {
    arrays: [arr(candidates.map((v) => v), { label: 'arr（候補）' })],
  });

  dfs(0, target);

  t.push(
    7,
    '探索終了。条件を満たす組み合わせを列挙した。',
    {
      arrays: [
        arr(
          candidates.map((v) => v),
          {
            label: 'arr（候補）',
            marks: candidates.map((_, idx) => ({ index: idx, tone: 'done' })),
          },
        ),
      ],
    },
    { vars: vars(['output', formatResults(result), 'done']) },
  );

  return t.done(formatResults(result));
}

export const combinationSum: Lesson = {
  id: 'combination-sum',
  plate: 28,
  title: '合計が目標になる組み合わせ（重複使用可・枝刈り）',
  pattern: 'バックトラック（枝刈り）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '候補を昇順にし、残りが0なら記録、負なら枝刈り（warn）。同じ候補は繰り返し使える。',
  tags: ['バックトラック', '枝刈り', 'Combination Sum', 'DFS'],
  problem:
    '重複なしの候補配列と目標値が与えられる。候補からいくつか選んで合計を target にする組み合わせをすべて列挙せよ。同じ候補は何度でも使ってよい。',
  inputSpec: '「候補（昇順推奨） | 目標値」の形式（例: "2, 3, 6, 7 | 7"）。',
  outputSpec: '条件を満たす組み合わせを空白区切りで並べる（例: [2, 2, 3] [7]）。',
  constraints: ['候補は重複なし', '1 ≤ target ≤ 比較的小さい値（可視化用）'],
  applicability: ['同じ要素を繰り返し使える選択問題', '残り値で枝刈りできるとき'],
  counterexamples: [
    '候補に負数があると単純な枝刈りが使えない',
    '候補に 0 があると無限ループの恐れがある',
  ],
  insight:
    '候補を昇順にしておくと、val > remain の時点で以降も全て val より大きいので探索を打ち切れる（枝刈り）。同じ候補を再利用するため dfs は i（現在の index）から再開する。',
  pitfalls: [
    'dfs を i+1 にすると同じ候補を使い回せない（今回は i）',
    'remain が負になったら戻る（枝刈り）',
    '結果の順序や重複排除のルールに注意する',
  ],
  complexity: { time: '指数時間（枝刈りで改善）', space: 'O(n)（再帰の深さ。出力を除く）', note: 'target と候補の関係で変動' },
  defaultInput: '2, 3, 6, 7 | 7',
  presets: [
    { label: '基本', input: '2, 3, 6, 7 | 7' },
    { label: '枝刈りあり', input: '2, 3, 5 | 8' },
    { label: '単一解', input: '2, 4, 6 | 6' },
  ],
  code: {
    ts: `function combinationSum(candidates: number[], target: number): number[][] {
  const res: number[][] = [];
  const cur: number[] = [];
  candidates.sort((a,b)=>a-b);
  function dfs(start: number, remain: number) {
    if (remain === 0) { res.push([...cur]); return; }
    for (let i = start; i < candidates.length; i++) {
      const val = candidates[i];
      if (val > remain) break; // prune
      cur.push(val);
      dfs(i, remain - val);
      cur.pop();
    }
  }
  dfs(0, target);
  return res;
}`,
    python: `def combination_sum(candidates, target):
    res = []
    cur = []
    candidates.sort()
    def dfs(start, remain):
        if remain == 0:
            res.append(cur[:])
            return
        for i in range(start, len(candidates)):
            val = candidates[i]
            if val > remain:
                break
            cur.append(val)
            dfs(i, remain - val)
            cur.pop()
    dfs(0, target)
    return res`,
    go: `func combinationSum(candidates []int, target int) [][]int {
  sort.Ints(candidates)
  res := [][]int{}
  cur := []int{}
  var dfs func(int,int)
  dfs = func(start, remain int) {
    if remain == 0 {
      tmp := append([]int{}, cur...)
      res = append(res, tmp)
      return
    }
    for i := start; i < len(candidates); i++ {
      val := candidates[i]
      if val > remain { break }
      cur = append(cur, val)
      dfs(i, remain-val)
      cur = cur[:len(cur)-1]
    }
  }
  dfs(0, target)
  return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '2, 3, 6, 7 | 7', expect: '[2, 2, 3] [7]' },
    { label: '枝刈りあり', input: '2, 3, 5 | 8', expect: '[2, 2, 2, 2] [2, 3, 3] [3, 5]' },
    { label: '単一解', input: '2, 4, 6 | 6', expect: '[2, 2, 2] [2, 4] [6]' },
    { label: '解なし', input: '2, 4 | 5', expect: '' },
    { label: '1つで到達', input: '3, 5, 8 | 8', expect: '[3, 5] [8]' },
  ],
  related: ['combinations', 'subsets'],
};