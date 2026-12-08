import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';

type Op =
  | { kind: 'put'; key: number; value: number }
  | { kind: 'get'; key: number };

interface Input {
  capacity: number;
  ops: Op[];
}

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「容量 | 操作列」の形式です（例: 2 | put 1 1, put 2 2, get 1, put 3 3, get 2）。');
  }
  if (!/^\d+$/.test(parts[0])) throw new InputError('容量は正の整数で入力してください。');
  const capacity = Number(parts[0]);
  if (capacity < 1 || capacity > 6) throw new InputError('容量は 1〜6 にしてください。');

  const tokens = parts[1].split(/[,/]+/).map((s) => s.trim()).filter(Boolean);
  if (tokens.length === 0) throw new InputError('操作を1つ以上指定してください（例: put 1 1, get 1）。');
  if (tokens.length > 12) throw new InputError('操作は 12 個以下にしてください。');
  const ops: Op[] = [];
  for (const tok of tokens) {
    const mPut = tok.match(/^put\s+(-?\d+)\s+(-?\d+)$/i);
    const mGet = tok.match(/^get\s+(-?\d+)$/i);
    if (mPut) {
      ops.push({ kind: 'put', key: Number(mPut[1]), value: Number(mPut[2]) });
    } else if (mGet) {
      ops.push({ kind: 'get', key: Number(mGet[1]) });
    } else {
      throw new InputError(`操作「${tok}」が読めません。"put k v" または "get k" の形式にしてください。`);
    }
  }
  return { capacity, ops };
}

function stateArray(map: Map<number, number>): string[] {
  // Map iteration order = insertion order (oldest -> newest) in JS
  return Array.from(map.entries()).map(([k, v]) => `${k}:${v}`);
}

function run(raw: string) {
  const { capacity, ops } = parse(raw);
  const t = new TraceBuilder();
  const map = new Map<number, number>(); // key -> value, order = LRU..MRU
  const outputs: string[] = [];

  const frame = (highlightKey: number | null, tone: 'active' | 'done' | 'warn' | 'compare') => {
    const entries = stateArray(map);
    const marks: { index: number; tone: 'active' | 'done' | 'warn' | 'compare' }[] = [];
    if (highlightKey !== null) {
      let idx = 0;
      for (const [k] of map.entries()) {
        if (k === highlightKey) { marks.push({ index: idx, tone }); break; }
        idx++;
      }
    }
    return {
      arrays: [arr(entries.length > 0 ? entries : ['(empty)'], { label: 'キャッシュ（左=古い / 右=新しい）', marks: entries.length > 0 ? marks : [] })],
    };
  };

  t.push(5, `容量 ${capacity} の LRU キャッシュ。Map の挿入順を「古い→新しい」として使う。`, frame(null, 'active'), {
    vars: vars(['capacity', capacity, 'active'], ['size', 0]),
  });

  for (let idx = 0; idx < ops.length; idx++) {
    const op = ops[idx];
    if (op.kind === 'get') {
      if (map.has(op.key)) {
        const val = map.get(op.key)!;
        // move to recent: delete then set
        map.delete(op.key);
        map.set(op.key, val);
        outputs.push(String(val));
        t.push(10, `get(${op.key}): ヒット。値 ${val} を返し、キー ${op.key} を最新位置へ移動。`, frame(op.key, 'done'), {
          vars: vars(['op', `get ${op.key}`, 'active'], ['return', val, 'done'], ['size', map.size]),
        });
      } else {
        outputs.push('-1');
        t.push(14, `get(${op.key}): ミス。-1 を返す。`, frame(null, 'warn'), {
          vars: vars(['op', `get ${op.key}`, 'active'], ['return', -1, 'warn'], ['size', map.size]),
        });
      }
    } else {
      // put
      if (map.has(op.key)) {
        map.delete(op.key);
        map.set(op.key, op.value);
        t.push(19, `put(${op.key}, ${op.value}): 既存キーなので値を更新し、最新位置へ移動。`, frame(op.key, 'active'), {
          vars: vars(['op', `put ${op.key} ${op.value}`, 'active'], ['size', map.size]),
        });
      } else {
        if (map.size >= capacity) {
          // evict oldest (first key)
          const oldest = map.keys().next().value as number;
          map.delete(oldest);
          map.set(op.key, op.value);
          t.push(23, `put(${op.key}, ${op.value}): 容量超過。最も古いキー ${oldest} を追い出してから追加。`, frame(op.key, 'compare'), {
            vars: vars(['op', `put ${op.key} ${op.value}`, 'active'], ['evict', oldest, 'warn'], ['size', map.size]),
          });
        } else {
          map.set(op.key, op.value);
          t.push(26, `put(${op.key}, ${op.value}): 空きあり。そのまま追加（最新位置）。`, frame(op.key, 'active'), {
            vars: vars(['op', `put ${op.key} ${op.value}`, 'active'], ['size', map.size]),
          });
        }
      }
    }
  }

  const out = outputs.join(' ');
  t.push(30, `全操作完了。get の返り値: ${out || '(なし)'}。`, frame(null, 'done'), {
    vars: vars(['答え', out || '(なし)', 'done']),
  });

  return t.done(out);
}

const CODE_TS = `class LRUCache {
  private cap: number;
  private map: Map<number, number>;

  constructor(capacity: number) {
    this.cap = capacity;
    this.map = new Map(); // 挿入順 = 古い→新しい
  }

  get(key: number): number {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key)!;
    // 参照されたので最新へ移動
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  put(key: number, value: number): void {
    if (this.map.has(key)) {
      // 既存なら更新して最新へ
      this.map.delete(key);
      this.map.set(key, value);
      return;
    }
    if (this.map.size >= this.cap) {
      // 最も古い（先頭）を追い出す
      const oldest = this.map.keys().next().value as number;
      this.map.delete(oldest);
    }
    this.map.set(key, value);
  }
}`;

const CODE_PY = `class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.map: dict[int, int] = {}  # 挿入順 = 古い→新しい (Python 3.7+)

    def get(self, key: int) -> int:
        if key not in self.map:
            return -1
        val = self.map.pop(key)
        # 参照されたので最新へ移動
        self.map[key] = val
        return val

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            # 既存なら更新して最新へ
            self.map.pop(key)
            self.map[key] = value
            return
        if len(self.map) >= self.cap:
            # 最も古い（先頭）を追い出す
            oldest = next(iter(self.map))
            del self.map[oldest]
        self.map[key] = value`;

const CODE_GO = `type LRUCache struct {
	cap  int
	keys []int
	vals map[int]int
}

func NewLRUCache(capacity int) *LRUCache {
	return &LRUCache{cap: capacity, keys: []int{}, vals: map[int]int{}}
}

func (c *LRUCache) moveToEnd(key int) {
	for i, k := range c.keys {
		if k == key {
			c.keys = append(c.keys[:i], c.keys[i+1:]...)
			c.keys = append(c.keys, key)
			return
		}
	}
}

func (c *LRUCache) Get(key int) int {
	v, ok := c.vals[key]
	if !ok {
		return -1
	}
	c.moveToEnd(key)
	return v
}

func (c *LRUCache) Put(key, value int) {
	if _, ok := c.vals[key]; ok {
		c.vals[key] = value
		c.moveToEnd(key)
		return
	}
	if len(c.keys) >= c.cap {
		oldest := c.keys[0]
		c.keys = c.keys[1:]
		delete(c.vals, oldest)
	}
	c.keys = append(c.keys, key)
	c.vals[key] = value
}`;

export const lruCache: Lesson = {
  id: 'lru-cache',
  plate: 127,
  title: 'LRU Cache',
  pattern: 'Map の順序',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '順序付き Map で「古い→新しい」を保ち、get/put で触ったキーを最新へ移動、満杯なら最古を捨てる。',
  tags: ['design', 'hash-map', 'linked-list'],
  problem:
    '容量 capacity の LRU (Least Recently Used) キャッシュを設計せよ。\n\n- get(key): キーがあれば値を返し、そのキーを「最近使った」にする。無ければ -1。\n- put(key, value): キーがあれば値を更新して最新にする。無ければ追加する。容量超過なら最も長く使われていないキーを捨てる。\n\nget/put は平均 O(1) で動くこと。',
  inputSpec:
    '「容量 | 操作列」の形式。操作はカンマ区切りで "put k v" / "get k"。例: 2 | put 1 1, put 2 2, get 1, put 3 3, get 2（get の返り値を追跡する）。',
  outputSpec: 'get 操作の返り値を順に空白区切りで返す（get が無ければ空文字）。',
  constraints: ['容量は 1〜6', '操作数は 1〜12', 'key/value は整数'],
  applicability: [
    '最近使ったものを残し、古いものを自動で捨てたいキャッシュ。',
    '参照と更新を O(1) で行いつつ、使用順序も管理したい。',
  ],
  counterexamples: [
    'FIFO でよいなら単純なキューで足りる（使用で順序が変わらない）。',
    '容量無制限なら順序管理は不要。',
  ],
  insight:
    'O(1) get/put にはハッシュマップが要るが、マップだけでは「最も古い」を O(1) で特定できない。順序付き Map（JS の Map / Python 3.7+ dict）は挿入順を保持するので、参照時に delete→set で末尾に移し、先頭が最古になる。これで map 単体で LRU を実現できる。',
  pitfalls: [
    'get で値を返すだけで順序を更新し忘れる（参照も「使用」）。',
    '既存キーの put でサイズが増えたと勘違いして誤って追い出す。',
    '容量 0 相当の扱い（この教材では容量>=1に制限）。',
  ],
  complexity: { time: 'O(1) 平均 / 操作', space: 'O(capacity)', note: 'ハッシュマップの参照・挿入・削除は平均 O(1)。' },
  bruteForce: {
    name: '配列で使用順を管理',
    time: 'O(N) / 操作',
    space: 'O(capacity)',
    description: '毎回配列を線形探索して移動・削除すると操作ごとに O(N)。Map+順序で O(1) にできる。',
  },
  defaultInput: '2 | put 1 1, put 2 2, get 1, put 3 3, get 2, put 4 4, get 1, get 3, get 4',
  presets: [
    { label: '基本', input: '2 | put 1 1, put 2 2, get 1, put 3 3, get 2, put 4 4, get 1, get 3, get 4' },
    { label: '更新あり', input: '2 | put 1 1, put 2 2, put 1 10, get 1, get 2' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '2 | put 1 1, put 2 2, get 1, put 3 3, get 2, put 4 4, get 1, get 3, get 4', expect: '1 -1 -1 3 4' },
    { label: '更新', input: '2 | put 1 1, put 2 2, put 1 10, get 1, get 2', expect: '10 2' },
    { label: '容量1', input: '1 | put 1 1, put 2 2, get 1, get 2', expect: '-1 2' },
  ],
  related: ['copy-list-with-random-pointer'],
};
