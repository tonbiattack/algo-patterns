import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function majorityElement(nums: number[]): number {
  let candidate = nums[0];
  let count = 0;
  for (const value of nums) {
    if (count === 0) {
      candidate = value;
    }
    if (value === candidate) {
      count++;
    } else {
      count--;
    }
  }
  return candidate;
}`;

const CODE_PYTHON = `def majority_element(nums):
    candidate = nums[0]
    count = 0
    for value in nums:
        if count == 0:
            candidate = value
        if value == candidate:
            count += 1
        else:
            count -= 1
    return candidate`;

const CODE_GO = `func majorityElement(nums []int) int {
	candidate := nums[0]
	count := 0
	for _, value := range nums {
		if count == 0 {
			candidate = value
		}
		if value == candidate {
			count++
		} else {
			count--
		}
	}
	return candidate
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 15, name: '配列' });
  // validate majority exists (> n/2)
  const freq = new Map<number, number>();
  for (const v of nums) freq.set(v, (freq.get(v) ?? 0) + 1);
  let ok = false;
  for (const c of freq.values()) {
    if (c > nums.length / 2) ok = true;
  }
  if (!ok) throw new InputError('過半数（n/2 より多く）を占める要素がありません。この教材では過半数要素が存在する入力を使ってください。');
  return nums;
}

function run(raw: string) {
  const nums = parse(raw);
  const t = new TraceBuilder();

  let candidate = nums[0];
  let count = 0;
  t.push(2, '候補 candidate と票数 count を初期化する。', {
    arrays: [arr(nums, { label: 'nums' })],
  }, { vars: vars(['candidate', candidate], ['count', count]) });

  for (let i = 0; i < nums.length; i++) {
    const value = nums[i];
    t.push(4, 'nums[' + String(i) + '] = ' + String(value) + ' を見る。', {
      arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i', 'compare')], marks: [{ index: i, tone: 'compare' as const }] })],
    }, { vars: vars(['i', i], ['value', value], ['candidate', candidate], ['count', count]) });

    if (count === 0) {
      candidate = value;
      t.push(6, 'count が 0 なので候補を ' + String(value) + ' に入れ替える。', {
        arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'active' as const }] })],
      }, { vars: vars(['candidate', candidate, 'active'], ['count', count]) });
    }

    if (value === candidate) {
      count++;
      t.push(9, 'value が candidate と同じなので count を +1 して ' + String(count) + '。', {
        arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i', 'done')], marks: [{ index: i, tone: 'done' as const }] })],
      }, { vars: vars(['candidate', candidate], ['count', count, 'active']) });
    } else {
      count--;
      t.push(11, 'value が candidate と違うので count を -1 して ' + String(count) + '（相殺）。', {
        arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i', 'warn')], marks: [{ index: i, tone: 'warn' as const }] })],
      }, { vars: vars(['candidate', candidate], ['count', count, 'warn']) });
    }
  }

  t.push(14, '最後に残った candidate = ' + String(candidate) + ' が過半数要素。', {
    arrays: [arr(nums, { label: 'nums', marks: nums.map((v, idx) => ({ index: idx, tone: v === candidate ? 'done' as const : 'muted' as const })) })],
  }, { vars: vars(['答え', candidate, 'done']) });

  return t.done(String(candidate));
}

export const majorityElementLesson: Lesson = {
  id: 'majority-element',
  plate: 60,
  title: '過半数要素（Boyer-Moore）',
  pattern: 'Boyer-Moore — 投票',
  category: 'array-string',
  difficulty: 'basic',
  summary: '票の相殺を繰り返し、過半数を占める要素を 1 回の走査・定数メモリで残す。',
  tags: ['Boyer-Moore', '配列', '投票'],
  problem:
    '長さ n の整数配列 nums には、n/2 回より多く現れる要素（過半数要素）が必ず 1 つ存在する。その要素を返せ。数え上げ表を持たずに解く方法を考える。',
  inputSpec: '整数列をカンマ区切りで 1 行で与える。過半数要素が存在する入力にする。例: 2, 2, 1, 1, 1, 2, 2',
  outputSpec: '過半数要素（整数）。',
  constraints: ['1 ≤ nums.length ≤ 5*10^4（図では 15 要素まで）', '過半数要素は必ず存在する', '要素は整数（負数も可）'],
  applicability: [
    'ある値が全体の半分より多く現れることが保証されている。',
    '要素の個数をハッシュマップで持たず、メモリ O(1) で済ませたい。',
    'ストリームのように 1 回走査で決めたい。',
  ],
  counterexamples: [
    '過半数要素の存在が保証されない場合、最後に残った candidate が本当に過半数かを 2 周目で検証する必要がある。',
    '「n/3 を超える要素をすべて列挙」のような拡張は、候補を 2 つ持つ変形が必要。',
  ],
  insight:
    '過半数要素は他のすべての要素と 1 対 1 で相殺してもまだ残る。候補と同じなら票を足し、違えば票を減らし、0 になったら候補を入れ替えると、最後に残る候補が過半数要素になる。',
  pitfalls: [
    'count が 0 のときに候補を入れ替えるのを先に行う。',
    '過半数が存在しない一般ケースでは、この 1 周だけでは正しさを保証できない。',
    '「ちょうど半分」は過半数ではない（この問題は n/2 より多い）。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '候補とカウンタだけを保持する。' },
  bruteForce: {
    name: 'ハッシュマップで数える',
    time: 'O(n)',
    space: 'O(n)',
    description: '各値の出現回数を数えて最大を返す。分かりやすいが要素の種類数ぶんのメモリが要る。',
  },
  defaultInput: '2, 2, 1, 1, 1, 2, 2',
  presets: [
    { label: '基本', input: '2, 2, 1, 1, 1, 2, 2' },
    { label: 'ほぼ同じ値', input: '3, 3, 4, 3, 3' },
    { label: '1 要素', input: '9' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '2, 2, 1, 1, 1, 2, 2', expect: '2' },
    { label: '別の値', input: '3, 3, 4, 3, 3', expect: '3' },
    { label: '1 要素', input: '9', expect: '9' },
    { label: '負数を含む', input: '-1, -1, 2, -1', expect: '-1' },
  ],
  related: ['most-frequent-number', 'single-number'],
};
