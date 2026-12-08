import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

type Op = { kind: 'set'; key: string; value: string; timestamp: number } | { kind: 'get'; key: string; timestamp: number };

function parse(raw: string): Op[] {
  const lines = raw
    .split(/\n|;/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new InputError('操作が空です。例: set foo bar 1; get foo 1');
  if (lines.length > 12) throw new InputError('操作は12個までにしてください。');
  const ops: Op[] = [];
  for (const line of lines) {
    const parts = line.split(/\s+/).filter(Boolean);
    if (parts[0] === 'set') {
      if (parts.length !== 4) throw new InputError(`set は「set key value timestamp」形式です: ${line}`);
      const ts = Number(parts[3]);
      if (!Number.isInteger(ts) || ts < 1) throw new InputError(`timestamp は1以上の整数です: ${line}`);
      ops.push({ kind: 'set', key: parts[1], value: parts[2], timestamp: ts });
    } else if (parts[0] === 'get') {
      if (parts.length !== 3) throw new InputError(`get は「get key timestamp」形式です: ${line}`);
      const ts = Number(parts[2]);
      if (!Number.isInteger(ts) || ts < 1) throw new InputError(`timestamp は1以上の整数です: ${line}`);
      ops.push({ kind: 'get', key: parts[1], timestamp: ts });
    } else {
      throw new InputError(`不明な操作「${parts[0]}」。set または get を使ってください。`);
    }
  }
  return ops;
}

function binarySearchFloor(timestamps: number[], target: number): number {
  let lo = 0;
  let hi = timestamps.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (timestamps[mid] <= target) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}

function run(raw: string): Trace {
  const ops = parse(raw);
  const t = new TraceBuilder();
  const store = new Map<string, { timestamp: number; value: string }[]>();
  const outputs: string[] = [];

  const snapshot = (activeKey: string | null) => {
    const entries = Array.from(store.entries()).map(([k, list]) => {
      const v = list.map((e) => `${e.value}@${e.timestamp}`).join(', ');
      const tone = activeKey !== null && k === activeKey ? ('active' as const) : undefined;
      return [k, v, tone] as [string, string, 'active' | undefined];
    });
    return mapOf(entries, { label: 'Map: key -> [(value@timestamp)...]' });
  };

  const opLabels = ops.map((op) => (op.kind === 'set' ? `set ${op.key} ${op.value} ${op.timestamp}` : `get ${op.key} ${op.timestamp}`));

  t.push(2, '空のストアを用意する。各キーに (timestamp, value) の配列を持つ。', {
    arrays: [arr(opLabels, { label: 'operations' })],
    maps: [snapshot(null)],
  }, { vars: vars(['ops', ops.length]) });

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (op.kind === 'set') {
      const list = store.get(op.key) ?? [];
      list.push({ timestamp: op.timestamp, value: op.value });
      store.set(op.key, list);
      t.push(
        6,
        `set ${op.key} = "${op.value}" @${op.timestamp}。配列末尾に追加（timestampは昇順で来る）。`,
        {
          arrays: [arr(opLabels, { label: 'operations', pointers: [{ index: i, label: 'i', tone: 'active' as const }], marks: opLabels.map((_, idx) => ({ index: idx, tone: idx < i ? 'muted' as const : idx === i ? 'active' as const : 'compare' as const })) })],
          maps: [snapshot(op.key)],
          table: table(list.map((e) => [e.timestamp, e.value]), { label: `key="${op.key}" の履歴`, colLabels: ['timestamp', 'value'], cellWidth: 90 }),
        },
        { vars: vars(['op', 'set'], ['key', op.key], ['timestamp', op.timestamp]) },
      );
    } else {
      const list = store.get(op.key) ?? [];
      const timestamps = list.map((e) => e.timestamp);
      const idx = binarySearchFloor(timestamps, op.timestamp);
      const value = idx >= 0 ? list[idx].value : '';
      outputs.push(value === '' ? '""' : value);
      t.push(
        10,
        idx >= 0
          ? `get ${op.key} @${op.timestamp}。timestamp <= ${op.timestamp} の最大位置は ${idx}（t=${timestamps[idx]}）。値 "${value}"。`
          : `get ${op.key} @${op.timestamp}。timestamp <= ${op.timestamp} の値は存在しない。空文字。`,
        {
          arrays: [
            arr(opLabels, { label: 'operations', pointers: [{ index: i, label: 'i', tone: 'active' as const }], marks: opLabels.map((_, idx2) => ({ index: idx2, tone: idx2 < i ? 'muted' as const : idx2 === i ? 'active' as const : 'compare' as const })) }),
            arr(timestamps.length > 0 ? timestamps : ['(empty)'], {
              label: `key="${op.key}" timestamps`,
              marks: timestamps.map((_, j) => ({ index: j, tone: j === idx ? 'done' as const : 'muted' as const })),
            }),
          ],
          maps: [snapshot(op.key)],
        },
        { vars: vars(['op', 'get'], ['key', op.key], ['query t', op.timestamp], ['result', value === '' ? '""' : value, idx >= 0 ? 'done' : 'warn']) },
      );
    }
  }

  const answer = outputs.length > 0 ? outputs.join(', ') : '(no gets)';
  t.push(15, `全操作完了。get の結果: ${answer}`, {
    arrays: [arr(opLabels, { label: 'operations' })],
    maps: [snapshot(null)],
  }, { vars: vars(['答え', answer, 'done']) });
  return t.done(answer);
}

const codeTs = `class TimeMap {
  private store = new Map<string, { t: number; v: string }[]>();

  set(key: string, value: string, timestamp: number): void {
    const list = this.store.get(key) ?? [];
    list.push({ t: timestamp, v: value }); // timestamp は昇順
    this.store.set(key, list);
  }

  get(key: string, timestamp: number): string {
    const list = this.store.get(key);
    if (!list) return '';
    let lo = 0;
    let hi = list.length - 1;
    let ans = -1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (list[mid].t <= timestamp) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans === -1 ? '' : list[ans].v;
  }
}

const tm = new TimeMap();
tm.set('foo', 'bar', 1);
console.log(tm.get('foo', 1));`;

const codePython = `class TimeMap:
    def __init__(self):
        self.store: dict[str, list[tuple[int, str]]] = {}

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.store.setdefault(key, []).append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        items = self.store.get(key, [])
        lo, hi = 0, len(items) - 1
        ans = -1
        while lo <= hi:
            mid = (lo + hi) // 2
            if items[mid][0] <= timestamp:
                ans = mid
                lo = mid + 1
            else:
                hi = mid - 1
        return "" if ans == -1 else items[ans][1]

tm = TimeMap()
tm.set("foo", "bar", 1)
print(tm.get("foo", 1))`;

const codeGo = `package main

import "fmt"

type entry struct {
	t int
	v string
}

type TimeMap struct {
	store map[string][]entry
}

func Constructor() TimeMap {
	return TimeMap{store: map[string][]entry{}}
}

func (tm *TimeMap) Set(key string, value string, timestamp int) {
	tm.store[key] = append(tm.store[key], entry{t: timestamp, v: value})
}

func (tm *TimeMap) Get(key string, timestamp int) string {
	list := tm.store[key]
	lo, hi := 0, len(list)-1
	ans := -1
	for lo <= hi {
		mid := (lo + hi) / 2
		if list[mid].t <= timestamp {
			ans = mid
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}
	if ans == -1 {
		return ""
	}
	return list[ans].v
}

func main() {
	tm := Constructor()
	tm.Set("foo", "bar", 1)
	fmt.Println(tm.Get("foo", 1))
}`;

export const timeBasedKv: Lesson = {
  id: 'time-based-key-value-store',
  plate: 117,
  title: 'Time Based Key Value Store',
  pattern: 'Hash Map + Binary Search — 時刻付き履歴',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: 'キーごとに (timestamp, value) の昇順配列を持ち、get では timestamp 以下で最大の時刻を二分探索で探す。',
  tags: ['ハッシュマップ', '二分探索', '設計'],
  problem:
    '時刻付きキー値ストアを設計せよ。set(key, value, timestamp) は値を保存する。get(key, timestamp) は、そのキーで timestamp 以下の最大 timestamp を持つ値を返す。存在しなければ空文字を返す。',
  inputSpec: '1行1操作。set: "set key value timestamp"、get: "get key timestamp"。行区切りは改行または ;。例: set foo bar 1; get foo 1; get foo 3',
  outputSpec: 'get 操作の結果を順にカンマ区切りで出力（空文字は ""）',
  constraints: [
    '1 ≤ 操作数 ≤ 12',
    'key, value は空白を含まない文字列',
    'timestamp は 1 以上の整数',
    'set の timestamp は同一キーについて厳密に増加',
  ],
  applicability: [
    '同じキーに時系列で値が積まれ、過去時点の参照が必要',
    'set の時刻が昇順なので、各キーの履歴配列は自然にソート済みになる',
    '「指定時刻以下で最新」を高速に引きたい（線形探索より二分探索）',
  ],
  counterexamples: [
    'timestamp が昇順に来ない場合、配列のソート順が崩れて二分探索できない',
    '「ちょうどその時刻」を引くだけならハッシュマップ1段で足りる',
    '履歴の削除・更新が頻繁に入ると、配列構造の維持コストが変わる',
  ],
  insight:
    'キーで辞書引きし、値は時刻昇順の履歴配列にする。set は末尾追加 O(1)。get は「timestamp <= query の右端」を二分探索で探すので O(log n)。データ構造の選び方で操作ごとの計算量が決まる。',
  pitfalls: [
    'get は「ちょうど一致」ではなく「以下で最大」。upper-bound 的な判定が必要',
    'キーが存在しない / 条件を満たす時刻がない場合は空文字を返す',
    'set の timestamp が昇順という前提が二分探索の根拠。前提が崩れると壊れる',
  ],
  complexity: { time: 'set O(1), get O(log n)', space: 'O(n)', note: 'n はそのキーに保存されたエントリ数。' },
  bruteForce: {
    name: 'get で線形探索',
    time: 'get O(n)',
    space: 'O(n)',
    description: '履歴を後ろから順に見れば正しいが、履歴が長いと get が遅い。',
  },
  defaultInput: 'set foo bar 1\nget foo 1\nget foo 3\nset foo bar2 4\nget foo 4\nget foo 5',
  presets: [
    { label: '基本', input: 'set foo bar 1\nget foo 1\nget foo 3\nset foo bar2 4\nget foo 4\nget foo 5' },
    { label: '未登録/過去', input: 'set a x 2\nget a 1\nget a 2\nget b 2' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本', input: 'set foo bar 1\nget foo 1\nget foo 3\nset foo bar2 4\nget foo 4\nget foo 5', expect: 'bar, bar, bar2, bar2' },
    { label: '未登録/過去', input: 'set a x 2\nget a 1\nget a 2\nget b 2', expect: '"", x, ""' },
    { label: '複数キー', input: 'set k1 v1 1\nset k2 v2 2\nget k1 2\nget k2 2', expect: 'v1, v2' },
  ],
  related: ['binary-search-bound', 'top-k-frequent'],
};
