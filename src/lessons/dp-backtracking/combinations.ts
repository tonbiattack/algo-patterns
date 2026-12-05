import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { n: number; k: number } {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「n | k」の形式です（例: 4 | 2）。');
  }
  const n = Number(parts[0]);
  const k = Number(parts[1]);
  if (!Number.isInteger(n) || !Number.isInteger(k)) {
    throw new InputError('n と k は整数で入力してください（例: 4 | 2）。');
  }
  if (n < 1 || n > 5) {
    throw new InputError('n は 1 〜 5 の範囲で入力してください（可視化のため）。');
  }
  if (k < 1 || k > n) {
    throw new InputError('k は 1 以上 n 以下にしてください。');
  }
  return { n, k };
}

function formatCombos(combos: number[][]): string {
  return combos.map((c) => `[${c.join(', ')}]`).join(' ');
}

function run(raw: string): Trace {
  const { n, k } = parse(raw);
  const t = new TraceBuilder();
  const result: number[][] = [];
  const current: number[] = [];
  const nums = Array.from({ length: n }, (_, i) => i + 1);

  t.push(
    1,
    `入力: 1〜${n} から ${k} 個を選ぶ組み合わせを列挙する。`,
    {
      arrays: [
        arr(
          nums.map((v) => v),
          {
            label: 'arr（1〜n）',
            subLabels: nums.map(() => ''),
          },
        ),
      ],
    },
    { vars: vars(['n', n], ['k', k]) },
  );

  function dfs(start: number) {
    if (current.length === k) {
      result.push([...current]);
      t.push(
        2,
        `k 個選び終わった。組み合わせを記録: [${current.join(', ')}]。`,
        {
          arrays: [
            arr(
              nums.map((v) => v),
              {
                label: 'arr（1〜n）',
                marks: nums.map((v) => (current.includes(v) ? { index: v - 1, tone: 'done' } : { index: v - 1, tone: 'muted' })),
              },
            ),
          ],
        },
        { vars: vars(['current', `[${current.join(', ')}]`], ['result数', result.length]) },
      );
      return;
    }
    for (let i = start; i <= n; i++) {
      current.push(i);
      t.push(
        3,
        `値 ${i} を選択。current = [${current.join(', ')}]（残り ${k - current.length} 個）。`,
        {
          arrays: [
            arr(
              nums.map((v) => v),
              {
                label: 'arr（1〜n）',
                marks: nums.map((v) => {
                  if (current.includes(v)) return { index: v - 1, tone: 'active' };
                  if (v < i) return { index: v - 1, tone: 'muted' };
                  return { index: v - 1, tone: 'compare' };
                }),
                pointers: [ptr(i - 1, `選択:${i}`, 'active')],
              },
            ),
          ],
        },
        { vars: vars(['start', start], ['i', i], ['current', `[${current.join(', ')}]`]) },
      );
      dfs(i + 1);
      current.pop();
      t.push(
        4,
        `バックトラック: 値 ${i} を外す。current = [${current.join(', ')}]。`,
        {
          arrays: [
            arr(
              nums.map((v) => v),
              {
                label: 'arr（1〜n）',
                marks: nums.map((v) => {
                  if (current.includes(v)) return { index: v - 1, tone: 'active' };
                  return { index: v - 1, tone: 'muted' };
                }),
                pointers: [ptr(i - 1, `戻す:${i}`, 'warn')],
              },
            ),
          ],
        },
        { vars: vars(['戻した値', i], ['current', `[${current.join(', ')}]`]) },
      );
    }
  }

  t.push(5, 'DFS を開始（start=1）。', {
    arrays: [arr(nums.map((v) => v), { label: 'arr（1〜n）' })],
  });

  dfs(1);

  t.push(
    6,
    'すべての組み合わせを列挙した。',
    {
      arrays: [
        arr(
          nums.map((v) => v),
          {
            label: 'arr（1〜n）',
            marks: nums.map(() => ({ index: nums.indexOf(nums[0]), tone: 'done' })).map((_, idx) => ({ index: idx, tone: 'done' })),
          },
        ),
      ],
    },
    { vars: vars(['output', formatCombos(result), 'done']) },
  );

  return t.done(formatCombos(result));
}

export const combinations: Lesson = {
  id: 'combinations',
  plate: 27,
  title: '組み合わせをすべて列挙する',
  pattern: 'バックトラック（組み合わせ）',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '1〜n から k 個選ぶ。start を進めて重複や逆順を避けながら列挙する。',
  tags: ['バックトラック', '組み合わせ', 'DFS', '枝刈りなし基本'],
  problem:
    '1 から n までの整数から k 個を選ぶすべての組み合わせを列挙せよ。',
  inputSpec: '「n | k」の形式（例: "4 | 2"）。1 ≤ k ≤ n ≤ 5 を想定。',
  outputSpec: 'すべての組み合わせを空白区切りで並べる（例: [1, 2] [1, 3] ...）。',
  constraints: ['1 ≤ k ≤ n ≤ 5（可視化のため小さくする）'],
  applicability: ['順序を区別しない選び方を全列挙したいとき', 'start を固定して重複選択を防ぐとき'],
  counterexamples: ['n が大きいと C(n,k) が大きくなり得る', '順列と違い順序は関係ない'],
  insight:
    '前に選んだ数より大きい数だけを候補にする（start を渡す）ことで、同じ組み合わせを別順序で重複生成しない。',
  pitfalls: [
    'start の更新を i（次の値）にするか i+1 にするかで意味が変わる（今回は i+1）',
    'k 個に達したら必ず記録して return する',
  ],
  complexity: { time: 'O(k * C(n,k))', space: 'O(k)', note: '組み合わせ数ぶん生成' },
  defaultInput: '4 | 2',
  presets: [
    { label: '基本', input: '4 | 2' },
    { label: '3個選ぶ', input: '5 | 3' },
    { label: '全選択', input: '3 | 3' },
  ],
  code: {
    ts: `function combine(n: number, k: number): number[][] {
  const res: number[][] = [];
  const cur: number[] = [];
  function dfs(start: number) {
    if (cur.length === k) { res.push([...cur]); return; }
    for (let i = start; i <= n; i++) {
      cur.push(i);
      dfs(i + 1);
      cur.pop();
    }
  }
  dfs(1);
  return res;
}`,
    python: `def combine(n, k):
    res = []
    cur = []
    def dfs(start):
        if len(cur) == k:
            res.append(cur[:])
            return
        for i in range(start, n + 1):
            cur.append(i)
            dfs(i + 1)
            cur.pop()
    dfs(1)
    return res`,
    go: `func combine(n, k int) [][]int {
  res := [][]int{}
  cur := []int{}
  var dfs func(int)
  dfs = func(start int) {
    if len(cur) == k {
      tmp := append([]int{}, cur...)
      res = append(res, tmp)
      return
    }
    for i := start; i <= n; i++ {
      cur = append(cur, i)
      dfs(i + 1)
      cur = cur[:len(cur)-1]
    }
  }
  dfs(1)
  return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '4 | 2', expect: '[1, 2] [1, 3] [1, 4] [2, 3] [2, 4] [3, 4]' },
    { label: '3個選ぶ', input: '5 | 3', expect: '[1, 2, 3] [1, 2, 4] [1, 2, 5] [1, 3, 4] [1, 3, 5] [1, 4, 5] [2, 3, 4] [2, 3, 5] [2, 4, 5] [3, 4, 5]' },
    { label: '全選択', input: '3 | 3', expect: '[1, 2, 3]' },
    { label: 'k=1', input: '4 | 1', expect: '[1] [2] [3] [4]' },
    { label: 'n=k', input: '2 | 2', expect: '[1, 2]' },
  ],
  related: ['subsets', 'permutations'],
};