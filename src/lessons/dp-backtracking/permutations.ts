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

function formatPerms(perms: number[][]): string {
  return perms.map((p) => `[${p.join(', ')}]`).join(' ');
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();
  const used = new Array(nums.length).fill(false);
  const current: number[] = [];
  const result: number[][] = [];

  t.push(
    1,
    '入力を読み込む。使用済み配列で残り候補を管理しながら順列を作る。',
    {
      arrays: [
        arr(
          nums.map((n) => n),
          {
            label: 'arr（元の数列）',
            subLabels: nums.map(() => '未使用'),
          },
        ),
      ],
    },
    { vars: vars(['nums', `[${nums.join(', ')}]`]) },
  );

  function dfs(depth: number) {
    if (depth === nums.length) {
      result.push([...current]);
      t.push(
        2,
        `深さ ${depth} に到達。1つの順列が完成: [${current.join(', ')}]。`,
        {
          arrays: [
            arr(
              nums.map((n) => n),
              {
                label: 'arr（元の数列）',
                marks: nums.map((_, i) => ({ index: i, tone: 'done' })),
                subLabels: nums.map((n, i) => (used[i] ? `使用:${n}` : '未使用')),
              },
            ),
          ],
        },
        { vars: vars(['current', `[${current.join(', ')}]`], ['result数', result.length]) },
      );
      return;
    }

    for (let i = 0; i < nums.length; i++) {
      if (used[i]) {
        t.push(
          3,
          `インデックス ${i}（値 ${nums[i]}）は使用済みなのでスキップ。`,
          {
            arrays: [
              arr(
                nums.map((n) => n),
                {
                  label: 'arr（元の数列）',
                  marks: [{ index: i, tone: 'muted' }],
                  pointers: [ptr(i, 'skip', 'muted')],
                  subLabels: nums.map((n, idx) => (used[idx] ? `使用:${n}` : '未使用')),
                },
              ),
            ],
          },
          { vars: vars(['depth', depth], ['i', i], ['nums[i]', nums[i]]) },
        );
        continue;
      }

      used[i] = true;
      current.push(nums[i]);
      t.push(
        4,
        `インデックス ${i}（値 ${nums[i]}）を選択。current = [${current.join(', ')}]。`,
        {
          arrays: [
            arr(
              nums.map((n) => n),
              {
                label: 'arr（元の数列）',
                marks: [{ index: i, tone: 'active' }],
                pointers: [ptr(i, '選択', 'active')],
                subLabels: nums.map((n, idx) => (used[idx] ? `使用:${n}` : '未使用')),
              },
            ),
          ],
        },
        { vars: vars(['depth', depth], ['選択', nums[i]], ['current', `[${current.join(', ')}]`]) },
      );

      dfs(depth + 1);

      current.pop();
      used[i] = false;
      t.push(
        5,
        `バックトラック: 値 ${nums[i]} を取り消す。current = [${current.join(', ')}]。`,
        {
          arrays: [
            arr(
              nums.map((n) => n),
              {
                label: 'arr（元の数列）',
                marks: [{ index: i, tone: 'warn' }],
                pointers: [ptr(i, '戻す', 'warn')],
                subLabels: nums.map((n, idx) => (used[idx] ? `使用:${n}` : '未使用')),
              },
            ),
          ],
        },
        { vars: vars(['depth', depth], ['戻した値', nums[i]], ['current', `[${current.join(', ')}]`]) },
      );
    }
  }

  t.push(6, 'DFS を開始する。', {
    arrays: [
      arr(
        nums.map((n) => n),
        { label: 'arr（元の数列）', subLabels: nums.map(() => '未使用') },
      ),
    ],
  });

  dfs(0);

  t.push(
    7,
    'すべての順列を列挙した。',
    {
      arrays: [
        arr(
          nums.map((n) => n),
          {
            label: 'arr（元の数列）',
            marks: nums.map((_, i) => ({ index: i, tone: 'done' })),
            subLabels: nums.map((n) => `使用:${n}`),
          },
        ),
      ],
    },
    { vars: vars(['output', formatPerms(result), 'done']) },
  );

  return t.done(formatPerms(result));
}

export const permutations: Lesson = {
  id: 'permutations',
  plate: 26,
  title: '順列をすべて列挙する',
  pattern: 'バックトラック（順列）',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '使用済みを管理しながら、残りの候補から1つずつ選んで順列を作る。',
  tags: ['バックトラック', '順列', 'DFS', 'used'],
  problem:
    '重複のない整数の列が与えられたとき、そのすべての順列を列挙せよ。順列の順序は任意だが、ここでは辞書順に近い探索順で出力する。',
  inputSpec: 'カンマ区切りの整数列（例: "1, 2, 3"）。重複なし、1〜4 個を想定。',
  outputSpec: 'すべての順列を空白区切りで並べる（例: [1, 2, 3] [1, 3, 2] ...）。',
  constraints: ['1 ≤ 要素数 ≤ 4（可視化のため小さくする）', '各要素は 1〜4 の整数', '重複なし'],
  applicability: ['並べ方（順序）をすべて試したいとき', '要素を使い切る全探索が必要なとき'],
  counterexamples: [
    '要素数が大きいと n! で爆発する',
    '重複要素がある場合は重複順列の除去が別途必要',
  ],
  insight:
    '深さ優先で1つ選び、使ったら marked にし、次の深さへ進む。葉に達したら1つの順列として記録し、戻るときにマークを外して他の選択肢を試す。',
  pitfalls: [
    '使用済みフラグの付け外しを忘れると正しい列挙にならない',
    'current 配列を共有したまま result に入れると中身が変わるのでコピーが必要',
  ],
  complexity: { time: 'O(n * n!)', space: 'O(n)', note: '順列は n! 個、各生成にコピー等がかかる' },
  defaultInput: '1, 2, 3',
  presets: [
    { label: '基本', input: '1, 2, 3' },
    { label: '2要素', input: '1, 2' },
    { label: '1要素', input: '1' },
  ],
  code: {
    ts: `function permute(nums: number[]): number[][] {
  const res: number[][] = [];
  const used = new Array(nums.length).fill(false);
  const cur: number[] = [];
  function dfs() {
    if (cur.length === nums.length) { res.push([...cur]); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; cur.push(nums[i]);
      dfs();
      cur.pop(); used[i] = false;
    }
  }
  dfs();
  return res;
}`,
    python: `def permute(nums):
    res = []
    used = [False] * len(nums)
    cur = []
    def dfs():
        if len(cur) == len(nums):
            res.append(cur[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            cur.append(nums[i])
            dfs()
            cur.pop()
            used[i] = False
    dfs()
    return res`,
    go: `func permute(nums []int) [][]int {
  res := [][]int{}
  used := make([]bool, len(nums))
  cur := []int{}
  var dfs func()
  dfs = func() {
    if len(cur) == len(nums) {
      tmp := append([]int{}, cur...)
      res = append(res, tmp)
      return
    }
    for i := range nums {
      if used[i] { continue }
      used[i] = true
      cur = append(cur, nums[i])
      dfs()
      cur = cur[:len(cur)-1]
      used[i] = false
    }
  }
  dfs()
  return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3', expect: '[1, 2, 3] [1, 3, 2] [2, 1, 3] [2, 3, 1] [3, 1, 2] [3, 2, 1]' },
    { label: '2要素', input: '1, 2', expect: '[1, 2] [2, 1]' },
    { label: '1要素', input: '1', expect: '[1]' },
    { label: '3要素', input: '2, 3, 4', expect: '[2, 3, 4] [2, 4, 3] [3, 2, 4] [3, 4, 2] [4, 2, 3] [4, 3, 2]' },
  ],
  related: ['subsets', 'combinations'],
};
