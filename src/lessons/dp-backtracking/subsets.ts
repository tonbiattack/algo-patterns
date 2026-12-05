import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 4, name: '数列' });
  const seen = new Set<number>();
  for (const n of nums) {
    if (n < 1 || n > 4) {
      throw new InputError('数列は 1 〜 4 の整数のみを入力してください（例: 1, 2, 3）。');
    }
    if (seen.has(n)) {
      throw new InputError('数列に重複は使えません。重複のない 1 〜 4 の数を入力してください。');
    }
    seen.add(n);
  }
  return nums;
}

function subsetsOrder(nums: number[]): number[][] {
  // 反復法で指定順: [], [1], [2],[1,2], [3],[1,3],[2,3],[1,2,3] となるように
  const res: number[][] = [[]];
  for (const v of nums) {
    const add: number[][] = [];
    for (const subset of res) {
      add.push([...subset, v]);
    }
    res.push(...add);
  }
  return res;
}

function formatSubsets(subsets: number[][]): string {
  return subsets.map((s) => `[${s.join(', ')}]`).join(' ');
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();

  const subsets = subsetsOrder(nums);

  t.push(
    1,
    '入力を読み込む。部分集合を空集合から順に作っていく。',
    {
      arrays: [
        arr(
          nums.map((n) => n),
          {
            label: 'arr（元の数列）',
            subLabels: nums.map(() => ''),
          },
        ),
      ],
    },
    { vars: vars(['nums', `[${nums.join(', ')}]`]) },
  );

  t.push(
    2,
    'まず空集合 [] を結果に入れる。',
    {
      arrays: [
        arr(
          nums.map((n) => n),
          {
            label: 'arr（元の数列）',
            marks: [],
          },
        ),
      ],
    },
    { vars: vars(['result', '[]']) },
  );

  // trace steps for each number added
  let currentCount = 1;
  for (let i = 0; i < nums.length; i++) {
    const v = nums[i];
    const before = subsets.slice(0, currentCount);
    const added = subsets.slice(currentCount, currentCount * 2);
    t.push(
      3,
      `要素 ${v} を追加する: 既存の各部分集合に ${v} を付け足して新しい部分集合を作る。`,
      {
        arrays: [
          arr(
            nums.map((n) => n),
            {
              label: 'arr（元の数列）',
              marks: [{ index: i, tone: 'active' }],
              pointers: [ptr(i, `選択中:${v}`, 'active')],
            },
          ),
        ],
      },
      {
        vars: vars(
          ['追加する要素', v],
          ['追加前', formatSubsets(before)],
          ['追加後に増える', formatSubsets(added)],
        ),
        detail: `既存 ${before.length} 個にそれぞれ ${v} を追加して ${added.length} 個を作り、合計 ${currentCount * 2} 個になる。`,
      },
    );
    currentCount *= 2;
  }

  t.push(
    4,
    'すべての要素を処理した。全ての部分集合が列挙された。',
    {
      arrays: [
        arr(
          nums.map((n) => n),
          {
            label: 'arr（元の数列）',
            marks: nums.map((_, idx) => ({ index: idx, tone: 'done' })),
          },
        ),
      ],
    },
    { vars: vars(['output', formatSubsets(subsets), 'done']) },
  );

  return t.done(formatSubsets(subsets));
}

export const subsets: Lesson = {
  id: 'subsets',
  plate: 25,
  title: '部分集合をすべて列挙する（冪集合）',
  pattern: 'バックトラック（部分集合）',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '各要素を「選ぶ／選ばない」で拡張し、空集合から順にすべての部分集合を作る。',
  tags: ['バックトラック', '部分集合', '冪集合', 'DFS'],
  problem:
    '重複のない整数の列が与えられたとき、そのすべての部分集合（冪集合）を列挙せよ。順序は問いませんが、ここでは分かりやすい順で出力する。',
  inputSpec: 'カンマ区切りの整数列（例: "1, 2, 3"）。重複なし、1〜4 個を想定。',
  outputSpec: 'すべての部分集合を空白区切りで並べる。各部分集合は [1, 2] の形で表す（例: [] [1] [2] [1, 2] ...）。',
  constraints: ['1 ≤ 要素数 ≤ 4（可視化のため小さくする）', '各要素は 1〜4 の整数', '重複なし'],
  applicability: [
    '全ての部分集合を列挙したいとき',
    '各要素について「含める/含めない」の二択で状態空間を探索するとき',
  ],
  counterexamples: [
    '要素数が大きい（20 以上）と部分集合が 2^n で爆発し実用的でない',
    '重複要素がある場合は別途重複除去が必要（この教材は重複なし前提）',
  ],
  insight:
    '空集合から始めて、1 つずつ要素を追加していくと、既存の部分集合すべてにその要素を足した新しい部分集合が得られる。これを繰り返すと全ての部分集合を漏れなく列挙できる。',
  pitfalls: [
    '要素の追加順で出力順が変わるため、期待する順序に合わせる実装が必要になることがある',
    '再帰で実装する場合はコピーの扱い（参照共有）に注意する',
  ],
  complexity: { time: 'O(n * 2^n)', space: 'O(n * 2^n)', note: '部分集合は 2^n 個、それぞれ長さ最大 n' },
  defaultInput: '1, 2, 3',
  presets: [
    { label: '基本', input: '1, 2, 3' },
    { label: '2要素', input: '1, 2' },
    { label: '1要素', input: '1' },
  ],
  code: {
    ts: `function subsets(nums: number[]): number[][] {
  const res: number[][] = [[]];
  for (const v of nums) {
    const add: number[][] = [];
    for (const s of res) {
      add.push([...s, v]);
    }
    res.push(...add);
  }
  return res;
}`,
    python: `def subsets(nums):
    res = [[]]
    for v in nums:
        add = []
        for s in res:
            add.append(s + [v])
        res.extend(add)
    return res`,
    go: `func subsets(nums []int) [][]int {
  res := [][]int{{}}
  for _, v := range nums {
    add := [][]int{}
    for _, s := range res {
      t := append([]int{}, s...)
      t = append(t, v)
      add = append(add, t)
    }
    res = append(res, add...)
  }
  return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3', expect: '[] [1] [2] [1, 2] [3] [1, 3] [2, 3] [1, 2, 3]' },
    { label: '2要素', input: '1, 2', expect: '[] [1] [2] [1, 2]' },
    { label: '1要素', input: '1', expect: '[] [1]' },
    { label: '3要素別順', input: '2, 3, 4', expect: '[] [2] [3] [2, 3] [4] [2, 4] [3, 4] [2, 3, 4]' },
  ],
  related: ['permutations', 'combinations'],
};
