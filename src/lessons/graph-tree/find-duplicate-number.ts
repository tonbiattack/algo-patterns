import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

interface Input {
  nums: number[];
}

function parse(raw: string): Input {
  const nums = parseNumberList(raw, { min: 2, max: 12, name: '配列' });
  const n = nums.length - 1;
  for (const v of nums) {
    if (!Number.isInteger(v) || v < 1 || v > n) {
      throw new InputError(`各値は 1 以上 ${n} 以下にしてください（配列長 ${nums.length} なので n=${n}）。`);
    }
  }
  // ensure at least one duplicate
  const seen = new Set<number>();
  let hasDup = false;
  for (const v of nums) {
    if (seen.has(v)) { hasDup = true; break; }
    seen.add(v);
  }
  if (!hasDup) throw new InputError('重複する数が 1 つ以上必要です。');
  return { nums };
}

function run(raw: string) {
  const { nums } = parse(raw);
  const t = new TraceBuilder();
  const n = nums.length;

  const frame = (slow: number | null, fast: number | null, marks?: { index: number; tone: 'active' | 'compare' | 'done' | 'warn' }[]) => {
    const pointers = [] as ReturnType<typeof ptr>[];
    if (slow !== null) pointers.push(ptr(slow, 'slow', 'active'));
    if (fast !== null && fast !== slow) pointers.push(ptr(fast, 'fast', 'compare'));
    if (fast !== null && fast === slow) pointers[0] = ptr(slow, 'slow/fast', 'warn');
    return {
      arrays: [arr(nums, { label: 'nums（index -> next = nums[index]）', pointers, marks: marks ?? [] })],
    };
  };

  t.push(6, '配列を「index から nums[index] へ進む」リンク付きリストとみなす。重複があるので閉路ができ、その入口が重複値。', frame(0, 0), {
    vars: vars(['n', n - 1], ['start', 0, 'active']),
    detail: `各値は 1..${n - 1} なので必ずどこかへ進む。`,
  });

  // Phase 1: find meeting point
  let slow = 0;
  let fast = 0;
  let step = 0;
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
    step++;
    t.push(11, `フェーズ1（合流点探し） step ${step}: slow = nums[slow] -> ${slow}, fast = nums[nums[fast前]] 的に2歩 -> ${fast}。`, frame(slow, fast), {
      vars: vars(['step', step], ['slow', slow, 'active'], ['fast', fast, 'compare']),
    });
    if (step > n + 5) break; // safety
  } while (slow !== fast);

  t.push(16, `slow == fast == ${slow} で合流。閉路の中で出会った。`, frame(slow, fast, [{ index: slow, tone: 'warn' }]), {
    vars: vars(['meeting', slow, 'warn']),
  });

  // Phase 2: find entrance
  t.push(18, 'フェーズ2: slow を先頭(0)に戻し、fast はそのまま。両方 1 歩ずつ進めると閉路の入口で再び合流する。', frame(0, fast), {
    vars: vars(['slow', 0, 'active'], ['fast', fast, 'compare']),
  });
  slow = 0;
  let step2 = 0;
  while (slow !== fast) {
    slow = nums[slow];
    fast = nums[fast];
    step2++;
    t.push(22, `フェーズ2 step ${step2}: slow -> ${slow}, fast -> ${fast}。`, frame(slow, fast), {
      vars: vars(['step', step2], ['slow', slow, 'active'], ['fast', fast, 'compare']),
    });
    if (step2 > n + 5) break;
  }

  t.push(21, `合流点 ${slow} が閉路の入口 = 重複する数。答えは ${slow}。`, frame(slow, fast, [{ index: slow, tone: 'done' }]), {
    vars: vars(['答え', slow, 'done']),
  });

  return t.done(String(slow));
}

const CODE_TS = `function findDuplicate(nums: number[]): number {
  // nums を next ポインタとみなす: i -> nums[i]
  // 重複があるので必ず閉路ができる

  // フェーズ1: slow=1歩, fast=2歩で合流点を探す
  let slow = 0;
  let fast = 0;
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow !== fast);

  // フェーズ2: 片方を先頭に戻して同速で進める
  slow = 0;
  while (slow !== fast) {
    slow = nums[slow];
    fast = nums[fast];
  }

  // 合流点が閉路の入口 = 重複値
  return slow;
}`;

const CODE_PY = `def find_duplicate(nums: list[int]) -> int:
    # nums を next ポインタとみなす: i -> nums[i]
    # 重複があるので必ず閉路ができる

    # フェーズ1: slow=1歩, fast=2歩で合流点を探す
    slow = 0
    fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break

    # フェーズ2: 片方を先頭に戻して同速で進める
    slow = 0
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]

    # 合流点が閉路の入口 = 重複値
    return slow`;

const CODE_GO = `func findDuplicate(nums []int) int {
	// nums を next ポインタとみなす: i -> nums[i]
	// 重複があるので必ず閉路ができる

	// フェーズ1: slow=1歩, fast=2歩で合流点を探す
	slow, fast := 0, 0
	for {
		slow = nums[slow]
		fast = nums[nums[fast]]
		if slow == fast {
			break
		}
	}

	// フェーズ2: 片方を先頭に戻して同速で進める
	slow = 0
	for slow != fast {
		slow = nums[slow]
		fast = nums[fast]
	}

	// 合流点が閉路の入口 = 重複値
	return slow
}`;

export const findDuplicateNumber: Lesson = {
  id: 'find-the-duplicate-number',
  plate: 126,
  title: 'Find The Duplicate Number',
  pattern: 'Floyd で閉路入口',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'nums を i -> nums[i] のリンクとみなすと重複により閉路ができる。Floyd のトータスとウサギで閉路入口（重複値）を見つける。',
  tags: ['array', 'two-pointers', 'floyd'],
  problem:
    'n+1 個の要素を持つ配列 nums があり、各値は 1〜n の範囲にある。重複する数は 1 つだけ存在する（複数回出てもよい）。配列を変更せず、追加メモリ O(1) でその重複値を返せ。\n\nnums[i] を「次のインデックス」とみなすとリンク付きリストになり、重複があるため閉路ができる。閉路の入口が重複値になる。',
  inputSpec:
    '数列をカンマ/空白区切りで入力する。長さ n+1、各値は 1〜n。例: 1,3,4,2,2',
  outputSpec: '重複している値を返す。',
  constraints: ['配列長は 2〜12', '各値は 1 以上 (配列長-1) 以下', '重複する値が少なくとも 1 つ存在する'],
  applicability: [
    '値の範囲がインデックス範囲に収まり、i -> nums[i] と辿れる。',
    '配列を書き換えず O(1) 追加メモリで重複を見つけたい。',
  ],
  counterexamples: [
    '値の範囲がインデックスに対応しない場合、このリンク解釈は使えない。',
    '重複が複数種類ある一般ケースでは別の手法が必要。',
    '配列を書き換えてよいなら負号マーキング等の別解もある。',
  ],
  insight:
    '値が 1..n なので「次」を辿ると必ず範囲内に留まり、n+1 個のノードが n 個の出口に向かうため必ず閉路が生まれる。2 つのノードが同じ値 x を指すとき x が入口になる。Floyd のフェーズ1で閉路内の合流点を見つけ、フェーズ2で入口（重複値）を特定できる。',
  pitfalls: [
    'フェーズ1は do-while 相当（最初から同じなので先に1回進める）。',
    'フェーズ2では fast も 1 歩ずつに戻す（2 歩のままにしない）。',
    'index 0 はどの値からも指されない（値は 1..n）ので開始点に使える。',
  ],
  complexity: { time: 'O(N)', space: 'O(1)', note: 'N は配列長。ポインタ2本のみ。' },
  bruteForce: {
    name: 'ソートまたは集合で確認',
    time: 'O(N log N) / O(N)',
    space: 'O(1) / O(N)',
    description: 'ソートして隣接比較すれば O(1) 追加だが配列を変更する。集合なら変更不要だが O(N) メモリ。',
  },
  defaultInput: '1,3,4,2,2',
  presets: [
    { label: '基本', input: '1,3,4,2,2' },
    { label: '先頭側で重複', input: '3,1,3,4,2' },
    { label: '同じ値が複数回', input: '2,2,2,2,2' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1,3,4,2,2', expect: '2' },
    { label: '先頭側', input: '3,1,3,4,2', expect: '3' },
    { label: '全て同じ', input: '2,2,2,2,2', expect: '2' },
    { label: '3が重複', input: '1,3,4,2,3', expect: '3' },
  ],
  related: ['iterative-dfs'],
};
