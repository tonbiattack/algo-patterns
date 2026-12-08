import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 6, name: '数列' });
  for (const n of nums) {
    if (n < 0 || n > 10) throw new InputError('数列は 0〜10 の整数にしてください。');
  }
  return nums;
}

export function subsetsWithDup(nums: number[]): number[][] {
  const sorted = [...nums].sort((a, b) => a - b);
  const res: number[][] = [];
  const path: number[] = [];

  const dfs = (start: number) => {
    res.push([...path]);
    for (let i = start; i < sorted.length; i++) {
      if (i > start && sorted[i] === sorted[i - 1]) continue;
      path.push(sorted[i]);
      dfs(i + 1);
      path.pop();
    }
  };

  dfs(0);
  return res;
}

function fmt(subsets: number[][]): string {
  return subsets.map((s) => `[${s.join(', ')}]`).join(' ');
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();
  const sorted = [...nums].sort((a, b) => a - b);
  const res: number[][] = [];
  const path: number[] = [];
  let steps = 0;

  t.push(
    1,
    '入力をソートする。同じ深さで同じ値を選ぶ枝はスキップして重複部分集合を防ぐ。',
    { arrays: [arr(sorted, { label: 'sorted nums' })] },
    { vars: vars(['sorted', `[${sorted.join(', ')}]`]) },
  );

  const dfs = (start: number) => {
    res.push([...path]);
    t.push(
      4,
      `現在の path [${path.join(', ')}] を部分集合として採用。`,
      { arrays: [arr(sorted, { label: 'sorted nums' })] },
      { vars: vars(['path', `[${path.join(', ')}]`, 'done'], ['count', res.length]) },
    );
    for (let i = start; i < sorted.length; i++) {
      if (i > start && sorted[i] === sorted[i - 1]) {
        t.push(
          7,
          `i=${i} の値 ${sorted[i]} は同じ深さで直前と同じなのでスキップ。`,
          {
            arrays: [
              arr(sorted, {
                label: 'sorted nums',
                marks: [{ index: i, tone: 'warn' }, { index: i - 1, tone: 'muted' }],
              }),
            ],
          },
          { vars: vars(['i', i], ['nums[i]', sorted[i], 'warn'], ['path', `[${path.join(', ')}]`]) },
        );
        continue;
      }
      path.push(sorted[i]);
      steps++;
      t.push(
        10,
        `nums[${i}]=${sorted[i]} を選んで path に追加。次は i+1 へ。`,
        {
          arrays: [
            arr(sorted, {
              label: 'sorted nums',
              marks: [{ index: i, tone: 'active' }],
            }),
          ],
        },
        { vars: vars(['choose', sorted[i], 'active'], ['path', `[${path.join(', ')}]`], ['next start', i + 1]) },
      );
      dfs(i + 1);
      const popped = path.pop() as number;
      t.push(
        12,
        `バックトラック: ${popped} を外す。`,
        {
          arrays: [
            arr(sorted, {
              label: 'sorted nums',
              marks: [{ index: i, tone: 'muted' }],
            }),
          ],
        },
        { vars: vars(['pop', popped, 'muted'], ['path', `[${path.join(', ')}]`]) },
      );
      if (steps > 40) return;
    }
  };

  dfs(0);

  const out = fmt(res);
  t.push(
    16,
    `探索完了。重複のない部分集合は ${res.length} 個。`,
    { arrays: [arr(sorted, { label: 'sorted nums', marks: sorted.map((_, i) => ({ index: i, tone: 'done' as const })) })] },
    { vars: vars(['答え', out, 'done']) },
  );
  return t.done(out);
}

const codeTs = `function subsetsWithDup(nums: number[]): number[][] {
  const sorted = [...nums].sort((a, b) => a - b);
  const res: number[][] = [];
  const path: number[] = [];

  function dfs(start: number): void {
    res.push([...path]);
    for (let i = start; i < sorted.length; i++) {
      if (i > start && sorted[i] === sorted[i - 1]) continue;
      path.push(sorted[i]);
      dfs(i + 1);
      path.pop();
    }
  }

  dfs(0);
  return res;
}`;

const codePython = `def subsets_with_dup(nums):
    nums.sort()
    res = []
    path = []

    def dfs(start):
        res.append(path[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return res`;

const codeGo = `func subsetsWithDup(nums []int) [][]int {
  sorted := append([]int{}, nums...)
  sort.Ints(sorted)
  res := [][]int{}
  path := []int{}

  var dfs func(start int)
  dfs = func(start int) {
    tmp := append([]int{}, path...)
    res = append(res, tmp)
    for i := start; i < len(sorted); i++ {
      if i > start && sorted[i] == sorted[i-1] { continue }
      path = append(path, sorted[i])
      dfs(i + 1)
      path = path[:len(path)-1]
    }
  }

  dfs(0)
  return res
}`;

export const subsetsII: Lesson = {
  id: 'subsets-ii',
  plate: 150,
  title: 'Subsets II',
  pattern: 'ソート＋重複枝刈り',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '重複を含む配列をソートし、同じ深さで同じ値の分岐をスキップして重複しない部分集合を列挙する。',
  tags: ['backtracking', 'array', 'dedupe'],
  problem:
    '重複を含む可能性がある整数配列 nums が与えられる。重複しない部分集合（冪集合）をすべて返せ。解の順序は問わないが、同じ部分集合を重複して含めてはならない。',
  inputSpec: 'カンマ区切りの整数列（例: "1,2,2"）。',
  outputSpec: '部分集合を [1, 2] の形で空白区切りに並べる。',
  constraints: ['1 <= nums.length <= 6 (可視化用)', '0 <= nums[i] <= 10'],
  applicability: [
    '重複要素を含む入力から、重複しない組合せ集合を列挙したいとき。',
    '「選ぶ/選ばない」を DFS で列挙しつつ同値分岐を刈りたいとき。',
  ],
  counterexamples: [
    '要素がすべて一意なら通常の Subsets で十分。',
    '部分集合ではなく順列が必要な場合は使い方が異なる。',
  ],
  insight:
    'ソート後、同じ深さで nums[i] == nums[i-1] のときに i を採用すると、直前と同じ部分集合がもう一度生成される。だから同じ深さの同値だけをスキップする。',
  pitfalls: [
    '「同じ深さ」の条件 i > start を落とすと、同じ値を次の階層で使う正当なケースまで消える。',
    'ソートしないと隣接比較で重複を検出できない。',
    '結果の重複除去を後処理でやると無駄な分岐が残る。',
  ],
  complexity: { time: 'O(n * 2^n)', space: 'O(n)', note: '出力サイズが支配的。重複枝刈りで実際の分岐は減る。' },
  bruteForce: {
    name: '全列挙して重複除去',
    time: 'O(n * 2^n * log(2^n))',
    space: 'O(n * 2^n)',
    description: 'すべての部分集合を作ってから集合化して重複を除く。簡単だが無駄が多い。',
  },
  defaultInput: '1,2,2',
  presets: [
    { label: '基本', input: '1,2,2' },
    { label: '重複多め', input: '2,2,2' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: '1,2,2', expect: '[] [1] [1, 2] [1, 2, 2] [2] [2, 2]' },
    { label: '重複多め', input: '2,2,2', expect: '[] [2] [2, 2] [2, 2, 2]' },
    { label: '重複なし', input: '1,2', expect: '[] [1] [1, 2] [2]' },
  ],
  related: ['subsets', 'combination-sum-ii'],
};
