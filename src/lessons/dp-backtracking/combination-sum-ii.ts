import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { candidates: number[]; target: number } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) throw new InputError('1行目に候補配列、2行目に target を入力してください。');
  const candidates = parseNumberList(lines[0], { min: 1, max: 8, name: 'candidates' });
  for (const n of candidates) {
    if (n < 1 || n > 20) throw new InputError('候補は 1〜20 の整数にしてください。');
  }
  if (!/^-?\d+$/.test(lines[1])) throw new InputError('target は整数で入力してください。');
  const target = Number(lines[1]);
  if (target < 1 || target > 30) throw new InputError('target は 1〜30 にしてください。');
  return { candidates, target };
}

export function solve(candidates: number[], target: number): number[][] {
  const nums = [...candidates].sort((a, b) => a - b);
  const res: number[][] = [];
  const path: number[] = [];

  const dfs = (start: number, remain: number) => {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue; // 同じ深さの重複をスキップ
      if (nums[i] > remain) break;
      path.push(nums[i]);
      dfs(i + 1, remain - nums[i]);
      path.pop();
    }
  };
  dfs(0, target);
  return res;
}

function fmtCombos(combos: number[][]): string {
  if (combos.length === 0) return '[]';
  return combos.map((c) => `[${c.join(',')}]`).join(' ');
}

function run(raw: string): Trace {
  const { candidates, target } = parse(raw);
  const t = new TraceBuilder();
  const nums = [...candidates].sort((a, b) => a - b);
  const res: number[][] = [];
  const path: number[] = [];
  let stepCount = 0;

  t.push(
    1,
    '候補をソートする。同じ値は同じ深さで1回だけ使うため、重複スキップの準備。',
    {
      arrays: [
        arr(nums, { label: 'sorted candidates' }),
      ],
    },
    { vars: vars(['target', target], ['sorted', `[${nums.join(', ')}]`]) },
  );

  const dfs = (start: number, remain: number) => {
    if (remain === 0) {
      res.push([...path]);
      t.push(
        6,
        `remain が 0。組合せ [${path.join(', ')}] を採用。`,
        { arrays: [arr(nums, { label: 'sorted candidates' })] },
        { vars: vars(['path', `[${path.join(', ')}]`, 'done'], ['remain', 0, 'done']), detail: `採用済み: ${fmtCombos(res)}` },
      );
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) {
        t.push(
          9,
          `i=${i} の値 ${nums[i]} は同じ深さで前と同じなのでスキップ（重複解を防ぐ）。`,
          {
            arrays: [
              arr(nums, {
                label: 'sorted candidates',
                marks: [{ index: i, tone: 'warn' }, ...(i > 0 ? [{ index: i - 1, tone: 'muted' as const }] : [])],
              }),
            ],
          },
          { vars: vars(['i', i], ['nums[i]', nums[i], 'warn'], ['remain', remain]) },
        );
        continue;
      }
      if (nums[i] > remain) {
        t.push(
          11,
          `nums[${i}]=${nums[i]} > remain=${remain}。ソート済みなのでこれ以降も不可、打ち切り。`,
          {
            arrays: [
              arr(nums, {
                label: 'sorted candidates',
                marks: [{ index: i, tone: 'warn' }],
              }),
            ],
          },
          { vars: vars(['i', i], ['nums[i]', nums[i], 'warn'], ['remain', remain, 'warn']) },
        );
        break;
      }
      path.push(nums[i]);
      stepCount++;
      const tone = 'active' as const;
      t.push(
        14,
        `nums[${i}]=${nums[i]} を選ぶ。path=[${path.join(', ')}], remain=${remain - nums[i]}。次は i+1 から。`,
        {
          arrays: [
            arr(nums, {
              label: 'sorted candidates',
              marks: [{ index: i, tone }],
            }),
          ],
        },
        {
          vars: vars(['choose', nums[i], 'active'], ['path', `[${path.join(', ')}]`], ['remain', remain - nums[i]]),
          detail: stepCount > 40 ? 'ステップ上限のため省略表示。' : undefined,
        },
      );
      dfs(i + 1, remain - nums[i]);
      const popped = path.pop() as number;
      t.push(
        16,
        `バックトラック: ${popped} を外して次の候補へ。`,
        {
          arrays: [
            arr(nums, {
              label: 'sorted candidates',
              marks: [{ index: i, tone: 'muted' }],
            }),
          ],
        },
        { vars: vars(['pop', popped, 'muted'], ['path', `[${path.join(', ')}]`], ['remain', remain]) },
      );
      if (stepCount > 40) return;
    }
  };

  dfs(0, target);

  const out = fmtCombos(res);
  t.push(
    20,
    `探索完了。見つかった組合せは ${res.length} 個。`,
    { arrays: [arr(nums, { label: 'sorted candidates', marks: nums.map((_, i) => ({ index: i, tone: 'done' as const })) })] },
    { vars: vars(['答え', out, 'done'], ['count', res.length, 'done']) },
  );
  return t.done(out);
}

const codeTs = `function combinationSum2(candidates: number[], target: number): number[][] {
  const nums = [...candidates].sort((a, b) => a - b);
  const res: number[][] = [];
  const path: number[] = [];

  function dfs(start: number, remain: number): void {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;
      if (nums[i] > remain) break;
      path.push(nums[i]);
      dfs(i + 1, remain - nums[i]);
      path.pop();
    }
  }

  dfs(0, target);
  return res;
}`;

const codePython = `def combination_sum2(candidates, target):
    nums = sorted(candidates)
    res = []
    path = []

    def dfs(start, remain):
        if remain == 0:
            res.append(path[:])
            return
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            if nums[i] > remain:
                break
            path.append(nums[i])
            dfs(i + 1, remain - nums[i])
            path.pop()

    dfs(0, target)
    return res`;

const codeGo = `func combinationSum2(candidates []int, target int) [][]int {
  nums := append([]int{}, candidates...)
  sort.Ints(nums)
  res := [][]int{}
  path := []int{}

  var dfs func(start, remain int)
  dfs = func(start, remain int) {
    if remain == 0 {
      tmp := append([]int{}, path...)
      res = append(res, tmp)
      return
    }
    for i := start; i < len(nums); i++ {
      if i > start && nums[i] == nums[i-1] { continue }
      if nums[i] > remain { break }
      path = append(path, nums[i])
      dfs(i+1, remain-nums[i])
      path = path[:len(path)-1]
    }
  }

  dfs(0, target)
  return res
}`;

export const combinationSumII: Lesson = {
  id: 'combination-sum-ii',
  plate: 149,
  title: 'Combination Sum II',
  pattern: 'ソート＋重複スキップ',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '候補をソートし、同じ深さで同じ値をスキップしながら、各要素を1回だけ使う組合せで target を作る。',
  tags: ['backtracking', 'array', 'pruning'],
  problem:
    '候補の整数配列 candidates と target が与えられる。各要素は1回だけ使える。合計が target になる重複しない組合せをすべて返せ。',
  inputSpec: '1行目: カンマ区切りの候補配列。2行目: target 整数。',
  outputSpec: '組合せを [1,2,3] のように並べ、空白区切りで返す。見つからなければ []。',
  constraints: ['1 <= candidates.length <= 8 (可視化用)', '1 <= candidates[i] <= 20', '1 <= target <= 30'],
  applicability: [
    '重複要素を含む候補から「各要素1回」の組合せを列挙したいとき。',
    '同じ深さで同値をスキップする枝刈りが効くとき。',
  ],
  counterexamples: [
    '同じ要素を何度も使ってよい場合は Combination Sum I の形（i を進めない）。',
    '順列を求める問題では別の visited 管理が必要。',
  ],
  insight:
    'ソートしておくと、(1) remain を超えたら break でき、(2) 同じ深さで同じ値を選ぶ分岐を i>start かつ同値のとき continue で潰せる。これで重複組合せが消える。',
  pitfalls: [
    '重複スキップは「同じ深さ」でのみ行う。i>start の条件を外すと別深さの正当な利用まで消える。',
    '各要素は1回なので再帰は i+1 へ進める（i のままにしない）。',
    '入力配列をソートせずに重複判定すると漏れや誤判定が起きる。',
  ],
  complexity: { time: 'O(2^n)', space: 'O(n)', note: '最悪は全探索だが、ソート＋枝刈りで実際は大きく減る。' },
  bruteForce: {
    name: '全部分集合を調べる',
    time: 'O(n * 2^n)',
    space: 'O(n)',
    description: '全ての選び方を試して合計が target のものを集め、重複を後で除去する。',
  },
  defaultInput: '10,1,2,7,6,1,5\n8',
  presets: [
    { label: '基本', input: '10,1,2,7,6,1,5\n8' },
    { label: '小さい例', input: '2,5,2,1,2\n5' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: '10,1,2,7,6,1,5\n8', expect: '[1,1,6] [1,2,5] [1,7] [2,6]' },
    { label: '小さい例', input: '2,5,2,1,2\n5', expect: '[1,2,2] [5]' },
    { label: '解なし', input: '2,4\n3', expect: '[]' },
  ],
  related: ['combination-sum', 'subsets-ii'],
};
