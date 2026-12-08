import type { Lesson } from '../../engine/lesson';
import { arr, ptr, stack, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface CarFleetInput {
  target: number;
  position: number[];
  speed: number[];
}

function parse(raw: string): CarFleetInput {
  const parts = raw.split('|').map((part) => part.trim());
  if (parts.length !== 3) {
    throw new InputError('入力は「目標位置 | 位置リスト | 速度リスト」の形式です（例: 12 | 10,8,0,5,3 | 2,4,1,1,3）。');
  }
  const target = parseInteger(parts[0], { min: 1, name: '目標位置' });
  const position = parseNumberList(parts[1], { min: 1, max: 12, name: '位置' });
  const speed = parseNumberList(parts[2], { min: position.length, max: position.length, name: '速度' });
  for (const p of position) {
    if (p < 0 || p >= target) throw new InputError('各位置は 0 以上 target 未満である必要があります。');
  }
  for (const s of speed) {
    if (s <= 0) throw new InputError('速度は 1 以上の整数にしてください。');
  }
  return { target, position, speed };
}

function run(raw: string): Trace {
  const { target, position, speed } = parse(raw);
  const t = new TraceBuilder();
  const cars = position.map((p, i) => ({ pos: p, speed: speed[i], time: (target - p) / speed[i] }));
  cars.sort((a, b) => b.pos - a.pos);
  const fleetStack: number[] = [];

  const posArr = cars.map((c) => c.pos);
  const timeArr = cars.map((c) => Number(c.time.toFixed(2)));

  const frame = (i: number, note: string, highlightTop = false) => ({
    arrays: [
      arr(posArr, {
        label: '位置（降順）',
        pointers: i >= 0 && i < posArr.length ? [ptr(i, 'i', 'active')] : [],
        marks: posArr.map((_, idx) =>
          idx < i ? { index: idx, tone: 'muted' as const } : idx === i ? { index: idx, tone: 'active' as const } : { index: idx, tone: 'compare' as const },
        ),
      }),
      arr(timeArr, {
        label: '到達時間 (target-pos)/speed',
        pointers: i >= 0 && i < timeArr.length ? [ptr(i, 'i', 'active')] : [],
      }),
    ],
    lists: [
      stack(fleetStack.map((v) => v.toFixed(2)), {
        label: 'fleet stack（各隊列の先頭到達時間）',
        marks: highlightTop && fleetStack.length > 0 ? [{ index: fleetStack.length - 1, tone: 'active' as const }] : [],
      }),
    ],
    caption: note,
  });

  t.push(3, '各車の到達時間を計算し、位置の降順（ゴールに近い順）に並べる。', frame(0, '前処理'), {
    vars: vars(['target', target], ['車数', cars.length]),
  });

  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    const top = fleetStack[fleetStack.length - 1];
    if (fleetStack.length === 0 || car.time > top) {
      fleetStack.push(car.time);
      t.push(
        9,
        fleetStack.length === 1
          ? `車(pos=${car.pos}) は最初の隊列になる。到達時間 ${car.time.toFixed(2)} を push。`
          : `車(pos=${car.pos}) の到達時間 ${car.time.toFixed(2)} は先頭隊列 ${top.toFixed(2)} より遅い。追いつけず新しい隊列。`,
        frame(i, '新しい隊列', true),
        { vars: vars(['pos', car.pos], ['time', car.time.toFixed(2), 'active'], ['fleet数', fleetStack.length]) },
      );
    } else {
      t.push(
        12,
        `車(pos=${car.pos}) の到達時間 ${car.time.toFixed(2)} は先頭隊列 ${top.toFixed(2)} 以下。追いついて合流する（pushしない）。`,
        frame(i, '合流'),
        { vars: vars(['pos', car.pos], ['time', car.time.toFixed(2)], ['先頭time', top.toFixed(2)]) },
      );
    }
  }

  t.push(15, `走査完了。スタックに残った数が隊列数 = ${fleetStack.length}。`, frame(cars.length, '完了', true), {
    vars: vars(['答え', fleetStack.length, 'done']),
  });
  return t.done(String(fleetStack.length));
}

const codeTs = `function carFleet(target: number, position: number[], speed: number[]): number {
  const cars = position.map((p, i) => ({
    pos: p,
    time: (target - p) / speed[i],
  }));
  cars.sort((a, b) => b.pos - a.pos);

  const stack: number[] = [];
  for (const car of cars) {
    const top = stack[stack.length - 1];
    if (stack.length === 0 || car.time > top) {
      stack.push(car.time); // 新しい隊列
    }
    // car.time <= top なら前の車に追いついて合流
  }
  return stack.length;
}

console.log(carFleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]));`;

const codePython = `def car_fleet(target: int, position: list[int], speed: list[int]) -> int:
    cars = sorted(
        ((p, (target - p) / s) for p, s in zip(position, speed)),
        key=lambda x: -x[0],
    )
    stack: list[float] = []
    for pos, time in cars:
        if not stack or time > stack[-1]:
            stack.append(time)  # 新しい隊列
        # time <= stack[-1] なら合流
    return len(stack)

print(car_fleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]))`;

const codeGo = `package main

import (
	"fmt"
	"sort"
)

type car struct {
	pos  int
	time float64
}

func carFleet(target int, position []int, speed []int) int {
	cars := make([]car, 0, len(position))
	for i, p := range position {
		cars = append(cars, car{pos: p, time: float64(target-p) / float64(speed[i])})
	}
	sort.Slice(cars, func(i, j int) bool { return cars[i].pos > cars[j].pos })

	stack := []float64{}
	for _, c := range cars {
		n := len(stack)
		if n == 0 || c.time > stack[n-1] {
			stack = append(stack, c.time)
		}
		// c.time <= top なら合流
	}
	return len(stack)
}

func main() {
	fmt.Println(carFleet(12, []int{10, 8, 0, 5, 3}, []int{2, 4, 1, 1, 3}))
}`;

export const carFleet: Lesson = {
  id: 'car-fleet',
  plate: 114,
  title: 'Car Fleet',
  pattern: 'Sort + Stack — 到達時間の単調スタック',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: 'ゴールに近い車から見て到達時間を比べる。前の隊列より早く着ける車は追いついて合流し、遅い車だけが新しい隊列を作る。',
  tags: ['スタック', 'ソート', '貪欲'],
  problem:
    '一直線の道路上に複数の車があり、各車は位置 position[i] から速度 speed[i] で target へ向かう。車は追い越せず、追いついたら前の車の速度に合わせて隊列（fleet）になる。ゴールに到着する隊列の数を求めよ。',
  inputSpec: '「目標位置 | 位置リスト | 速度リスト」。例: 12 | 10,8,0,5,3 | 2,4,1,1,3',
  outputSpec: '到着する隊列の数（整数）',
  constraints: [
    '1 ≤ 車数 ≤ 12',
    '0 ≤ position[i] < target',
    '1 ≤ speed[i]',
    'position の値は重複しない',
  ],
  applicability: [
    '追い越し不可で、後ろの車は前の車に追いつくと合流する',
    '各要素の「ゴール到達時間」が計算できる',
    'ゴールに近い側からの順序で合流判定が局所化できる',
  ],
  counterexamples: [
    '追い越しが許されるなら、合流ではなく単純な到達時間比較になる',
    '速度が途中で変わる場合、この静的な到達時間モデルは使えない',
    'ゴールではなく中間地点の通過順を問う問題は条件が変わる',
  ],
  insight:
    'ゴールに近い車ほど、後ろの車にブロックされる可能性のある「先頭候補」になる。位置降順で見て、今の車の到達時間がスタック先頭（直前の隊列）以下なら追いついて合流、より大きいなら誰にも追いつけず新しい隊列になる。',
  pitfalls: [
    '位置の昇順で処理すると、前方の合流情報が未確定で判定できない',
    '比較は「到達時間」。位置や速度だけでは合流可否は決まらない',
    '同じ到達時間は追いつく扱い（新しい隊列を作らない）',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: '位置でのソートが支配的。走査自体は O(n)。' },
  bruteForce: {
    name: 'シミュレーション',
    time: 'O(n^2)〜実装依存',
    space: 'O(n)',
    description: '時間を進めて衝突・合流を逐次シミュレートすると、状態管理が重くなる。',
  },
  defaultInput: '12 | 10,8,0,5,3 | 2,4,1,1,3',
  presets: [
    { label: '基本', input: '12 | 10,8,0,5,3 | 2,4,1,1,3' },
    { label: '全員合流', input: '10 | 3,5 | 3,1' },
    { label: '全員別隊列', input: '10 | 0,4,2 | 2,1,3' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本', input: '12 | 10,8,0,5,3 | 2,4,1,1,3', expect: '3' },
    { label: '全員合流', input: '10 | 3,5 | 3,1', expect: '1' },
    { label: '1台', input: '100 | 0 | 1', expect: '1' },
  ],
  related: ['next-greater', 'largest-rectangle'],
};
