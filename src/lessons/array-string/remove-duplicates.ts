import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function removeDuplicates(nums: number[]): number[] {
  if (nums.length === 0) return [];
  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[read - 1]) {
      nums[write] = nums[read];
      write++;
    }
  }
  return nums.slice(0, write);
}`;

const CODE_PYTHON = `def remove_duplicates(nums):
    if len(nums) == 0:
        return []
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[read - 1]:
            nums[write] = nums[read]
            write += 1
    return nums[:write]`;

const CODE_GO = `func removeDuplicates(nums []int) []int {
	if len(nums) == 0 {
		return []int{}
	}
	write := 1
	for read := 1; read < len(nums); read++ {
		if nums[read] != nums[read-1] {
			nums[write] = nums[read]
			write++
		}
	}
	return nums[:write]
}`;

function parse(raw: string): number[] {
  const t = raw.trim().replace(/^\[/, '').replace(/\]$/, '').trim();
  if (t === '' || t === '-') return [];
  const nums = parseNumberList(t, { min: 1, max: 15, name: '配列' });
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] < nums[i - 1]) throw new InputError('配列は昇順に並べてください（重複は可）。');
  }
  return nums;
}

function fmt(nums: number[]): string {
  return '[' + nums.join(', ') + ']';
}

function run(raw: string) {
  const nums = parse(raw);
  const t = new TraceBuilder();
  const work = nums.slice();

  if (work.length === 0) {
    t.push(2, '配列が空なので、結果も空。', { arrays: [arr([], { label: 'nums' })] }, { vars: vars(['答え', '[]', 'done']) });
    return t.done('[]');
  }

  let write = 1;
  t.push(3, 'write=1（次にユニーク値を書き込む位置）。先頭はそのまま確定。', {
    arrays: [arr(work, { label: 'nums', pointers: [ptr(0, '確定', 'done'), ptr(1, 'write', 'active')], marks: [{ index: 0, tone: 'done' as const }] })],
  }, { vars: vars(['write', write]) });

  for (let read = 1; read < work.length; read++) {
    t.push(4, 'read=' + String(read) + ' の値 ' + String(work[read]) + ' を、直前の ' + String(work[read - 1]) + ' と比べる。', {
      arrays: [arr(work, {
        label: 'nums',
        pointers: [ptr(read, 'read', 'compare'), ptr(write, 'write', 'active')],
        marks: [{ index: read, tone: 'compare' as const }, ...(write < read ? [{ index: read - 1, tone: 'muted' as const }] : [])],
      })],
    }, { vars: vars(['read', read], ['nums[read]', work[read]], ['nums[read-1]', work[read - 1]]) });

    if (work[read] !== work[read - 1]) {
      work[write] = work[read];
      t.push(6, '値が変わったのでユニーク。nums[' + String(write) + '] に ' + String(work[read]) + ' を書き込む。', {
        arrays: [arr(work, {
          label: 'nums',
          pointers: [ptr(read, 'read', 'compare'), ptr(write, 'write', 'active')],
          marks: [{ index: write, tone: 'active' as const }],
        })],
      }, { vars: vars(['write', write], ['書き込み', work[read], 'active']) });
      write++;
      t.push(7, 'write を ' + String(write) + ' に進める。', {
        arrays: [arr(work, {
          label: 'nums',
          pointers: [ptr(read, 'read', 'muted'), ...(write < work.length ? [ptr(write, 'write', 'active')] : [])],
          marks: work.map((_, idx) => ({ index: idx, tone: idx < write ? 'done' as const : 'muted' as const })),
        })],
      }, { vars: vars(['write', write]) });
    } else {
      t.push(5, '同じ値なので重複。write は動かさず読み飛ばす。', {
        arrays: [arr(work, {
          label: 'nums',
          pointers: [ptr(read, 'read', 'warn'), ptr(write, 'write', 'active')],
          marks: [{ index: read, tone: 'warn' as const }],
        })],
      }, { vars: vars(['write', write], ['重複', work[read], 'warn']) });
    }
  }

  const result = work.slice(0, write);
  t.push(10, 'write までがユニーク部分。結果は ' + fmt(result) + '。', {
    arrays: [arr(work, {
      label: 'nums',
      marks: work.map((_, idx) => ({ index: idx, tone: idx < write ? 'done' as const : 'muted' as const })),
    })],
  }, { vars: vars(['ユニーク数', write, 'done'], ['結果', fmt(result), 'done']) });

  return t.done(fmt(result));
}

export const removeDuplicatesLesson: Lesson = {
  id: 'remove-duplicates',
  plate: 57,
  title: '整列配列の重複除去',
  pattern: 'Two Pointers — 読み書きポインタ',
  category: 'array-string',
  difficulty: 'basic',
  summary: '整列済み配列を 1 回走査し、読み書き 2 ポインタで重複を詰めて残す。',
  tags: ['Two Pointers', '配列', 'in-place'],
  problem:
    '昇順に整列した整数配列 nums が与えられる。重複を取り除き、各値が 1 回だけ現れる昇順の配列を返せ。配列は整列済みであることを利用して、前から 1 回の走査で求める。',
  inputSpec: '昇順の整数列をカンマ区切りで 1 行で与える。空は「-」。例: 0, 0, 1, 1, 1, 2, 2, 3, 3, 4',
  outputSpec: '重複を除いた配列（例: [0, 1, 2, 3, 4]）。',
  constraints: ['0 ≤ nums.length ≤ 10^4（図では 15 要素まで）', 'nums は昇順に整列している', '要素は整数（負数も可）'],
  applicability: [
    '配列が整列済みで、同じ値は隣り合う。',
    '重複を除いた結果の順序（昇順）を保ちたい。',
    '追加の集合構造を使わず、走査だけで済ませたい。',
  ],
  counterexamples: [
    '未整列の配列では隣接比較だけでは重複を見逃す。先にソートするかハッシュ集合を使う。',
    '「出現回数を数える」問題なら頻度表の方が直接的。',
  ],
  insight:
    '整列済みなら重複は必ず隣に並ぶ。read が新しい値を見つけたときだけ write 位置に書き込めば、先頭から write までがユニーク列として詰まる。',
  pitfalls: [
    'write は「次に書く位置」。最初の要素は常にユニークなので write=1 から始める。',
    '比較は nums[read] と nums[read-1]（元の隣）で行う。書き込み後の領域と混同しない。',
    '空配列を忘れずに扱う。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)（返す配列を除く）', note: '入力配列をその場で書き換える。' },
  bruteForce: {
    name: '集合で重複判定して作り直す',
    time: 'O(n)',
    space: 'O(n)',
    description: '見た値を集合に入れ、未出現だけ新しい配列へ追加する。簡単だが追加メモリを使う。',
  },
  defaultInput: '0, 0, 1, 1, 1, 2, 2, 3, 3, 4',
  presets: [
    { label: '基本', input: '0, 0, 1, 1, 1, 2, 2, 3, 3, 4' },
    { label: '重複なし', input: '1, 2, 3' },
    { label: '全部同じ', input: '5, 5, 5, 5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '0, 0, 1, 1, 1, 2, 2, 3, 3, 4', expect: '[0, 1, 2, 3, 4]' },
    { label: '重複なし', input: '1, 2, 3', expect: '[1, 2, 3]' },
    { label: '全部同じ', input: '5, 5, 5, 5', expect: '[5]' },
    { label: '1 要素', input: '7', expect: '[7]' },
  ],
  related: ['merge-sorted-arrays', 'two-sum-sorted'],
};
