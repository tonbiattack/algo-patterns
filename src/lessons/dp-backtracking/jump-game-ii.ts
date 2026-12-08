import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { name: 'nums', min: 1, max: 12 });
  for (const n of nums) {
    if (!Number.isInteger(n)) throw new InputError('nums は整数で入力してください。');
    if (n < 0) throw new InputError('nums の各値は 0 以上にしてください。');
    if (n > 20) throw new InputError('各値は 20 以下にしてください（可視化のため）。');
  }
  return nums;
}

const CODE_TS = `function jump(nums: number[]): number {
  let jumps = 0;
  let currentEnd = 0;
  let farthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === currentEnd) {
      jumps++;
      currentEnd = farthest;
    }
  }
  return jumps;
}`;

const CODE_PYTHON = `def jump(nums: list[int]) -> int:
    jumps = 0
    current_end = 0
    farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == current_end:
            jumps += 1
            current_end = farthest
    return jumps`;

const CODE_GO = `func jump(nums []int) int {
    jumps := 0
    currentEnd := 0
    farthest := 0
    for i := 0; i < len(nums)-1; i++ {
        reach := i + nums[i]
        if reach > farthest {
            farthest = reach
        }
        if i == currentEnd {
            jumps++
            currentEnd = farthest
        }
    }
    return jumps
}`;

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();
  let jumps = 0;
  let currentEnd = 0;
  let farthest = 0;

  const frame = (i: number, caption?: string) => ({
    arrays: [
      arr(nums, {
        label: 'nums（最大ジャンプ長）',
        pointers: i >= 0 && i < nums.length ? [ptr(i, 'i')] : [],
        ranges:
          currentEnd >= 0
            ? [range(0, Math.min(currentEnd, nums.length - 1), '現在のジャンプ範囲', 'compare')]
            : undefined,
        marks: nums.map((_, k) => ({
          index: k,
          tone:
            k === i
              ? ('active' as const)
              : k === nums.length - 1
                ? ('done' as const)
                : k <= farthest
                  ? ('compare' as const)
                  : ('muted' as const),
        })),
      }),
    ],
    caption,
  });

  t.push(2, 'ジャンプ回数 jumps = 0、現在の範囲の終端 currentEnd = 0、到達可能な最遠点 farthest = 0 で開始する。', frame(-1, '初期化'), {
    vars: vars(['jumps', jumps], ['currentEnd', currentEnd], ['farthest', farthest]),
  });

  if (nums.length === 1) {
    t.push(12, '配列の長さが 1 なので、すでにゴールにいる。ジャンプ回数は 0。', frame(0, 'すでにゴール'), {
      vars: vars(['答え', 0, 'done']),
    });
    return t.done('0');
  }

  for (let i = 0; i < nums.length - 1; i++) {
    const reach = i + nums[i];
    const prevFarthest = farthest;
    farthest = Math.max(farthest, reach);

    t.push(6, `i=${i}（値 ${nums[i]}）から届くのは i+nums[i]=${reach}。farthest を ${prevFarthest} → ${farthest} に更新。`, frame(i, `i=${i} の到達範囲`), {
      vars: vars(['i', i], ['nums[i]', nums[i]], ['reach', reach], ['farthest', farthest, reach > prevFarthest ? 'active' : 'muted']),
    });

    if (i === currentEnd) {
      jumps++;
      currentEnd = farthest;
      t.push(8, `i が currentEnd に到達したので、ここで 1 回ジャンプする。jumps=${jumps}。`, frame(i, 'ジャンプ確定'), {
        vars: vars(['i', i, 'active'], ['jumps', jumps, 'done'], ['currentEnd(旧)', i]),
      });
      t.push(9, `次のジャンプで届く範囲の終端を farthest=${currentEnd} に伸ばす。`, frame(i, '範囲を更新'), {
        vars: vars(['currentEnd', currentEnd, 'active'], ['farthest', farthest]),
      });

      if (currentEnd >= nums.length - 1) {
        t.push(12, `currentEnd=${currentEnd} が最後尾 ${nums.length - 1} 以上に届いた。最小ジャンプ回数は ${jumps}。`, frame(i, 'ゴール到達可能'), {
          vars: vars(['答え', jumps, 'done']),
        });
        return t.done(String(jumps));
      }
    } else {
      t.push(7, `i=${i} はまだ currentEnd=${currentEnd} の手前。今のジャンプの範囲内なのでジャンプは増やさない。`, frame(i, '範囲内'), {
        vars: vars(['i', i], ['currentEnd', currentEnd], ['jumps', jumps]),
      });
    }
  }

  t.push(12, `ループ終了。最小ジャンプ回数は ${jumps}。`, frame(nums.length - 2, '完了'), {
    vars: vars(['答え', jumps, 'done']),
  });
  return t.done(String(jumps));
}

export const jumpGameIi: Lesson = {
  id: 'jump-game-ii',
  plate: 168,
  title: 'Jump Game II',
  pattern: '貪欲法（ジャンプ範囲の層）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各位置から届く最遠点を伸ばしつつ、現在のジャンプ範囲の終端に来たらジャンプ回数を1増やす。最後尾に到達する最小ジャンプ数を O(n) で求める。',
  tags: ['greedy', 'array', 'bfs-like'],
  problem:
    '各要素がその位置から進める最大ジャンプ長を表す配列 nums が与えられる。先頭（index 0）から最後の index に到達するための最小ジャンプ回数を返せ。最後の index には必ず到達できるものとする。',
  inputSpec: '数列（カンマ区切り）（例: 2, 3, 1, 1, 4）',
  outputSpec: '最後の index に到達する最小ジャンプ回数（整数）',
  constraints: ['1 <= nums.length <= 12（図示のため）', '0 <= nums[i] <= 20', '最後の index には必ず到達できる'],
  applicability: [
    '最小回数でゴールに届きたいが、各位置からの遷移先が区間として広がるとき。',
    'BFS の「層」を配列上で暗黙に扱い、キューを持たずに解きたいとき。',
    '到達可否ではなく最小ジャンプ回数が必要なとき。',
  ],
  counterexamples: [
    '到達できるかどうかだけなら Jump Game I の最遠点更新で十分。',
    '移動コストが一定でない場合はこの貪欲は使えず、Dijkstra などが必要。',
    '負方向への移動がある場合は区間の層の考え方がそのままでは使えない。',
  ],
  insight:
    '今のジャンプで届く範囲 [i..currentEnd] を 1 つの層とみなす。層の中を走査して farthest = max(i + nums[i]) を伸ばし、層の終端 currentEnd に来たら「次のジャンプ」を確定して currentEnd を farthest に更新する。各要素を1回見るだけで最小回数になる。',
  pitfalls: [
    'ループは nums.length - 1 の手前まで。最後尾にいるときに余計なジャンプを数えない。',
    'farthest の更新はジャンプ確定の判定より前に行う（currentEnd 自身からも伸ばせるため）。',
    '長さ 1 の配列は答え 0（すでにゴール）。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '配列を1回走査するだけで、追加メモリは定数。' },
  bruteForce: {
    name: '各位置から全ジャンプを DFS/BFS で全探索',
    time: 'O(2^n) 最悪',
    space: 'O(n)',
    description: '可能なジャンプ先をすべて試すと分岐が爆発する。BFS でも明示キューを使うが、この問題は層の端だけで十分。',
  },
  defaultInput: '2, 3, 1, 1, 4',
  presets: [
    { label: '基本', input: '2, 3, 1, 1, 4' },
    { label: 'もう1例', input: '2, 3, 0, 1, 4' },
    { label: '長さ1', input: '0' },
  ],
  code: {
    ts: CODE_TS,
    python: CODE_PYTHON,
    go: CODE_GO,
  },
  run,
  cases: [
    { label: '基本', input: '2, 3, 1, 1, 4', expect: '2' },
    { label: 'もう1例', input: '2, 3, 0, 1, 4', expect: '2' },
    { label: '長さ1', input: '0', expect: '0' },
    { label: '毎回1歩', input: '1, 1, 1, 1', expect: '3' },
  ],
  related: ['jump-game', 'climb-stairs'],
};
