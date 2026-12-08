import type { Lesson } from '../../engine/lesson';
import { stack, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

type Op =
  | { kind: 'push'; value: number }
  | { kind: 'pop' }
  | { kind: 'top' }
  | { kind: 'getMin' };

function parse(raw: string): Op[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) throw new InputError('操作を1行ずつ入力してください（例: push 5）。');
  const ops: Op[] = [];
  for (const line of lines) {
    const [cmd, arg] = line.split(/\s+/);
    if (cmd === 'push') {
      if (arg === undefined || !/^-?\d+$/.test(arg)) {
        throw new InputError(`push には整数が必要です: "${line}"`);
      }
      ops.push({ kind: 'push', value: Number(arg) });
    } else if (cmd === 'pop') {
      ops.push({ kind: 'pop' });
    } else if (cmd === 'top') {
      ops.push({ kind: 'top' });
    } else if (cmd === 'getMin') {
      ops.push({ kind: 'getMin' });
    } else {
      throw new InputError(`不明な操作です: "${cmd}"（push/pop/top/getMin）`);
    }
  }
  return ops;
}

function run(raw: string): Trace {
  const ops = parse(raw);
  const t = new TraceBuilder();
  const values: number[] = [];
  const mins: number[] = [];
  const outputs: string[] = [];

  const frame = () => ({
    lists: [
      stack(values.slice(), { label: 'stack' }),
      stack(mins.slice(), { label: 'minStack' }),
    ],
  });

  t.push(
    2,
    '空のスタックと補助 minStack を用意する。minStack の先頭は現在の最小値。',
    frame(),
    { vars: vars(['size', 0]) },
  );

  for (const op of ops) {
    if (op.kind === 'push') {
      const newMin = mins.length === 0 ? op.value : Math.min(mins[mins.length - 1], op.value);
      values.push(op.value);
      mins.push(newMin);
      t.push(
        6,
        `push ${op.value}。minStack には min(現在min, ${op.value}) = ${newMin} を積む。`,
        frame(),
        { vars: vars(['op', `push ${op.value}`], ['min', newMin, 'compare']) },
      );
    } else if (op.kind === 'pop') {
      if (values.length === 0) {
        throw new InputError('空のスタックに pop はできません。');
      }
      const v = values.pop() as number;
      const m = mins.pop() as number;
      t.push(
        10,
        `pop -> ${v}。minStack も同時に pop（${m} を取り除く）。`,
        frame(),
        { vars: vars(['op', 'pop'], ['popped', v, 'warn']) },
      );
    } else if (op.kind === 'top') {
      if (values.length === 0) throw new InputError('空のスタックに top はできません。');
      const v = values[values.length - 1];
      outputs.push(String(v));
      t.push(
        14,
        `top -> ${v}。スタックは変更しない。`,
        frame(),
        { vars: vars(['op', 'top'], ['top', v, 'done']) },
      );
    } else if (op.kind === 'getMin') {
      if (mins.length === 0) throw new InputError('空のスタックに getMin はできません。');
      const m = mins[mins.length - 1];
      outputs.push(String(m));
      t.push(18,
        `getMin -> ${m}。minStack の先頭が現在の最小値。`,
        frame(),
        { vars: vars(['op', 'getMin'], ['min', m, 'done']) },
      );
    }
  }

  t.push(
    20,
    `全操作完了。出力は [${outputs.join(', ')}]。`,
    frame(),
    { vars: vars(['答え', outputs.join(','), 'done']) },
  );

  return t.done(outputs.join(','));
}

const codeTs = `class MinStack {
  private stack: number[] = [];
  private minStack: number[] = [];

  push(val: number): void {
    this.stack.push(val);
    const currentMin = this.minStack.length === 0
      ? val
      : Math.min(this.minStack[this.minStack.length - 1], val);
    this.minStack.push(currentMin);
  }

  pop(): void {
    this.stack.pop();
    this.minStack.pop();
  }

  top(): number {
    return this.stack[this.stack.length - 1];
  }

  getMin(): number {
    return this.minStack[this.minStack.length - 1];
  }
}`;

const codePython = `class MinStack:
    def __init__(self):
        self.stack = []
        self.min_stack = []

    def push(self, val):
        self.stack.append(val)
        current_min = val if not self.min_stack else min(self.min_stack[-1], val)
        self.min_stack.append(current_min)

    def pop(self):
        self.stack.pop()
        self.min_stack.pop()

    def top(self):
        return self.stack[-1]

    def get_min(self):
        return self.min_stack[-1]`;

const codeGo = `type MinStack struct {
	stack    []int
	minStack []int
}

func Constructor() MinStack {
	return MinStack{stack: []int{}, minStack: []int{}}
}

func (s *MinStack) Push(val int) {
	s.stack = append(s.stack, val)
	currentMin := val
	if len(s.minStack) > 0 {
		last := s.minStack[len(s.minStack)-1]
		if last < currentMin {
			currentMin = last
		}
	}
	s.minStack = append(s.minStack, currentMin)
}

func (s *MinStack) Pop() {
	s.stack = s.stack[:len(s.stack)-1]
	s.minStack = s.minStack[:len(s.minStack)-1]
}

func (s *MinStack) Top() int {
	return s.stack[len(s.stack)-1]
}

func (s *MinStack) GetMin() int {
	return s.minStack[len(s.minStack)-1]
}`;

export const minStack: Lesson = {
  id: 'min-stack',
  plate: 112,
  title: 'Min Stack',
  pattern: '補助スタック',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '値スタックと同期する minStack を持ち、各 push 時点の最小値を O(1) で取得できるようにする。',
  tags: ['stack', 'design'],
  problem:
    'push/pop/top/getMin を O(1) でサポートするスタックを設計せよ。getMin は現在のスタック内の最小値を返す。',
  inputSpec: '1行に1操作。push X / pop / top / getMin。top と getMin の戻り値を順に出力する。',
  outputSpec: 'top/getMin の結果をカンマ区切りで返す。',
  constraints: ['操作数は 1..10^4', '値は整数', 'pop/top/getMin は空で呼ばれない前提'],
  applicability: [
    'スタックの通常操作に加えて最小値クエリが必要。',
    '各要素を push/pop する時点の情報を同期させられる。',
  ],
  counterexamples: [
    '任意位置の削除が必要なら単純な補助スタックでは足りない。',
    '最小値だけでなく中央値など別統計が必要なら別のデータ構造が要る。',
  ],
  insight:
    '各深さでの最小値は「その要素を含む時点の min」。値スタックと同じタイミングで minStack にも現在 min を積めば、pop しても過去の min が復元される。',
  pitfalls: [
    'push 時に minStack を更新し忘れると pop 後に最小値が壊れる。',
    '空スタックへの pop/top/getMin は未定義なので入力として扱わない。',
  ],
  complexity: { time: 'O(1) per op', space: 'O(n)', note: 'minStack が値スタックと同じ長さだけ伸びる。' },
  bruteForce: {
    name: 'getMin のたびに全走査',
    time: 'O(n) per getMin',
    space: 'O(n)',
    description: '値だけをスタックに持ち、最小値を聞かれるたびに全要素を走査する。',
  },
  defaultInput: 'push 5\npush 3\npush 7\ngetMin\npop\ntop\ngetMin',
  presets: [
    { label: '基本', input: 'push 5\npush 3\npush 7\ngetMin\npop\ntop\ngetMin' },
    { label: '負数', input: 'push -2\npush 0\npush -3\ngetMin\npop\ntop\ngetMin' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: 'push 5\npush 3\npush 7\ngetMin\npop\ntop\ngetMin', expect: '3,3,3' },
    { label: '負数', input: 'push -2\npush 0\npush -3\ngetMin\npop\ntop\ngetMin', expect: '-3,0,-2' },
    { label: '最小値の更新', input: 'push 2\npush 1\ngetMin\npop\ngetMin\ntop', expect: '1,2,2' },
  ],
};
