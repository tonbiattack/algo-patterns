import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { gas: number[]; cost: number[] } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    throw new InputError('1行目に gas 配列、2行目に cost 配列を入力してください（例: 1,2,3,4,5 / 3,4,5,1,2）。');
  }
  const gas = parseNumberList(lines[0], { name: 'gas', min: 1, max: 10 });
  const cost = parseNumberList(lines[1], { name: 'cost', min: 1, max: 10 });
  if (gas.length !== cost.length) {
    throw new InputError(`gas と cost の長さを揃えてください（gas=${gas.length}, cost=${cost.length}）。`);
  }
  for (const n of gas) {
    if (!Number.isInteger(n) || n < 0) throw new InputError('gas の各値は 0 以上の整数にしてください。');
    if (n > 20) throw new InputError('gas の各値は 20 以下にしてください（可視化のため）。');
  }
  for (const n of cost) {
    if (!Number.isInteger(n) || n < 0) throw new InputError('cost の各値は 0 以上の整数にしてください。');
    if (n > 20) throw new InputError('cost の各値は 20 以下にしてください（可視化のため）。');
  }
  return { gas, cost };
}

const CODE_TS = `function canCompleteCircuit(gas: number[], cost: number[]): number {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;
}`;

const CODE_PYTHON = `def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    total = 0
    tank = 0
    start = 0
    for i in range(len(gas)):
        diff = gas[i] - cost[i]
        total += diff
        tank += diff
        if tank < 0:
            start = i + 1
            tank = 0
    return start if total >= 0 else -1`;

const CODE_GO = `func canCompleteCircuit(gas []int, cost []int) int {
    total := 0
    tank := 0
    start := 0
    for i := 0; i < len(gas); i++ {
        diff := gas[i] - cost[i]
        total += diff
        tank += diff
        if tank < 0 {
            start = i + 1
            tank = 0
        }
    }
    if total >= 0 {
        return start
    }
    return -1
}`;

function run(raw: string): Trace {
  const { gas, cost } = parse(raw);
  const t = new TraceBuilder();
  let total = 0;
  let tank = 0;
  let start = 0;
  const diffArr = gas.map((g, i) => g - cost[i]);

  const frame = (i: number, caption?: string) => ({
    arrays: [
      arr(gas, {
        label: 'gas（得られる燃料）',
        pointers: i >= 0 && i < gas.length ? [ptr(i, 'i')] : [],
        marks: gas.map((_, k) => ({
          index: k,
          tone:
            k === i
              ? ('active' as const)
              : k === start
                ? ('done' as const)
                : ('muted' as const),
        })),
      }),
      arr(cost, {
        label: 'cost（次へ行くコスト）',
        pointers: i >= 0 && i < cost.length ? [ptr(i, 'i')] : [],
        marks: cost.map((_, k) => ({
          index: k,
          tone: k === i ? ('active' as const) : ('muted' as const),
        })),
      }),
      arr(diffArr, {
        label: 'diff = gas - cost',
        pointers: i >= 0 && i < diffArr.length ? [ptr(i, 'i')] : [],
        marks: diffArr.map((d, k) => ({
          index: k,
          tone:
            k === i
              ? d >= 0
                ? ('done' as const)
                : ('warn' as const)
              : ('muted' as const),
        })),
      }),
    ],
    caption,
  });

  t.push(2, 'total=0（全体の収支）、tank=0（現在のスタートからの燃料）、start=0（候補の開始位置）で初期化する。', frame(-1, '初期化'), {
    vars: vars(['total', total], ['tank', tank], ['start', start]),
  });

  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;

    t.push(6, `駅 ${i}: diff = gas[${i}] - cost[${i}] = ${gas[i]} - ${cost[i]} = ${diff}。total=${total}, tank=${tank}。`, frame(i, `駅 ${i} を通過`), {
      vars: vars(['i', i], ['gas[i]', gas[i]], ['cost[i]', cost[i]], ['diff', diff, diff >= 0 ? 'done' : 'warn'], ['total', total], ['tank', tank, tank >= 0 ? 'active' : 'warn']),
    });

    if (tank < 0) {
      const oldStart = start;
      start = i + 1;
      t.push(10, `tank が ${tank} で負になった。開始位置 ${oldStart}〜${i} からは ${i + 1} へ届かないので、start を ${start} にリセット。`, frame(i, 'スタートをリセット'), {
        vars: vars(['i', i], ['tank', tank, 'warn'], ['start', start, 'active'], ['理由', `${oldStart}〜${i} は不可`]),
      });
      tank = 0;
      t.push(11, 'tank を 0 に戻して、次の位置から再スタートする。', frame(i, 'tank リセット'), {
        vars: vars(['tank', tank], ['start', start]),
      });
    }
  }

  const ans = total >= 0 ? start : -1;
  if (total >= 0) {
    t.push(15, `全体の収支 total=${total} >= 0 なので一周できる。答えは開始 index ${start}。`, frame(gas.length - 1, '一周可能'), {
      vars: vars(['total', total, 'done'], ['答え', start, 'done']),
    });
  } else {
    t.push(15, `全体の収支 total=${total} < 0 なので、どこから始めても一周できない。答えは -1。`, frame(gas.length - 1, '一周不可能'), {
      vars: vars(['total', total, 'warn'], ['答え', -1, 'warn']),
    });
  }

  return t.done(String(ans));
}

export const gasStation: Lesson = {
  id: 'gas-station',
  plate: 169,
  title: 'Gas Station',
  pattern: '貪欲法（累積収支）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: 'gas と cost の差分を走査し、途中でタンクが負になったら開始位置を次に捨てる。全体収支が非負ならその開始位置で一周できる。',
  tags: ['greedy', 'array', 'prefix-sum'],
  problem:
    '円環上のガソリンスタンドが n 個あり、駅 i で gas[i] の燃料を得て、次の駅へ行くのに cost[i] かかる。一周して戻れる開始駅の index を返せ。存在しなければ -1 を返せ。解は一意とする。',
  inputSpec: '1行目: gas 配列（カンマ区切り）。2行目: cost 配列（カンマ区切り）。例: 1,2,3,4,5 / 3,4,5,1,2',
  outputSpec: '一周できる開始 index（整数）。不可能なら -1。',
  constraints: ['1 <= n <= 10（図示のため）', '0 <= gas[i], cost[i] <= 20', '解が存在するなら一意'],
  applicability: [
    '円環ルートの実行可能な開始点を1回の走査で決めたいとき。',
    '局所の赤字区間を捨ててよいことを、累積収支で正当化できるとき。',
    '「全体が黒字なら解がある」という性質を使えるとき。',
  ],
  counterexamples: [
    '最小コスト経路そのものを求める問題では別のアルゴリズムが必要。',
    '途中で給油量を選べるなど制約が変わると、この単純な差分貪欲は使えない。',
    '解が複数あり、すべて列挙したい場合は追加の条件整理が必要。',
  ],
  insight:
    'diff[i]=gas[i]-cost[i] とすると、区間の合計が負ならその区間のどこから始めても途中で破綻する。したがって tank が負になった地点 i までは開始候補から捨てて start=i+1 にできる。一方 total（全体合計）が >= 0 なら必ずどこか1点から一周でき、残った start がそれになる。',
  pitfalls: [
    'total と tank を分ける。total は実行可能性の判定、tank は開始位置のリセットに使う。',
    'tank が負になったら start を i+1 にして tank を 0 に戻す（i 自身も開始候補にできない）。',
    '全体収支 total < 0 ならどこから始めても不可能で -1。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '配列を1回走査するだけ。' },
  bruteForce: {
    name: '各開始点をシミュレーション',
    time: 'O(n^2)',
    space: 'O(1)',
    description: 'すべての開始位置から一周シミュレーションすると二重ループになる。',
  },
  defaultInput: '1,2,3,4,5\n3,4,5,1,2',
  presets: [
    { label: '基本（可能）', input: '1,2,3,4,5\n3,4,5,1,2' },
    { label: '不可能', input: '2,3,4\n3,4,3' },
    { label: '先頭が答え', input: '5,1,2,3,4\n4,4,1,5,1' },
  ],
  code: {
    ts: CODE_TS,
    python: CODE_PYTHON,
    go: CODE_GO,
  },
  run,
  cases: [
    { label: '基本（可能）', input: '1,2,3,4,5\n3,4,5,1,2', expect: '3' },
    { label: '不可能', input: '2,3,4\n3,4,3', expect: '-1' },
    { label: '途中が答え', input: '5,1,2,3,4\n4,4,1,5,1', expect: '4' },
  ],
  related: ['jump-game', 'jump-game-ii'],
};
