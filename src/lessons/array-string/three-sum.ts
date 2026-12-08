import type { Lesson } from '../../engine/lesson';
import { arr, ptr, vars, TraceBuilder } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 3, max: 12, name: 'nums' });
}

function run(raw: string): Trace {
  const nums = parse(raw).slice().sort((a, b) => a - b);
  const b = new TraceBuilder();
  const results: number[][] = [];

  b.push(2, `配列をソートする: [${nums.join(', ')}]。重複スキップと2ポインタが使える。`, {
    arrays: [arr(nums, { label: 'nums (sorted)' })],
  }, { vars: vars(['n', nums.length]) });

  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      b.push(5, `i=${i} の値 ${nums[i]} は直前と同じ。重複をスキップ。`, {
        arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'muted' }] })],
      }, { vars: vars(['i', i], ['nums[i]', nums[i], 'warn']) });
      continue;
    }

    let l = i + 1;
    let r = nums.length - 1;
    b.push(7, `i=${i} (値 ${nums[i]}) を固定。l=${l}, r=${r} で2ポインタ探索。`, {
      arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i'), ptr(l, 'l'), ptr(r, 'r')], marks: [{ index: i, tone: 'active' }] })],
    }, { vars: vars(['i', i], ['nums[i]', nums[i]], ['l', l], ['r', r]) });

    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      b.push(10, `sum = ${nums[i]} + ${nums[l]} + ${nums[r]} = ${sum}。`, {
        arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i'), ptr(l, 'l'), ptr(r, 'r')], marks: [{ index: i, tone: 'active' }, { index: l, tone: 'compare' }, { index: r, tone: 'compare' }] })],
      }, { vars: vars(['sum', sum], ['target', 0]) });

      if (sum === 0) {
        results.push([nums[i], nums[l], nums[r]]);
        b.push(12, `合計 0。三つ組 [${nums[i]}, ${nums[l]}, ${nums[r]}] を記録。`, {
          arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i'), ptr(l, 'l'), ptr(r, 'r')], marks: [{ index: i, tone: 'done' }, { index: l, tone: 'done' }, { index: r, tone: 'done' }] })],
        }, { vars: vars(['found', `[${nums[i]},${nums[l]},${nums[r]}]`, 'done'], ['count', results.length]) });

        const lv = nums[l];
        const rv = nums[r];
        while (l < r && nums[l] === lv) l++;
        while (l < r && nums[r] === rv) r--;
        b.push(15, '同じ値の重複を飛ばして l を進め r を戻す。', {
          arrays: [arr(nums, { label: 'nums', pointers: l < r ? [ptr(i, 'i'), ptr(l, 'l'), ptr(r, 'r')] : [ptr(i, 'i')], marks: [{ index: i, tone: 'active' }] })],
        }, { vars: vars(['l', l], ['r', r]) });
      } else if (sum < 0) {
        l++;
        b.push(18, `sum < 0 なので l を右へ進めて合計を大きくする。`, {
          arrays: [arr(nums, { label: 'nums', pointers: l < r ? [ptr(i, 'i'), ptr(l, 'l'), ptr(r, 'r')] : [ptr(i, 'i')], marks: [{ index: i, tone: 'active' }] })],
        }, { vars: vars(['sum', sum, 'warn'], ['l', l]) });
      } else {
        r--;
        b.push(21, `sum > 0 なので r を左へ戻して合計を小さくする。`, {
          arrays: [arr(nums, { label: 'nums', pointers: l < r ? [ptr(i, 'i'), ptr(l, 'l'), ptr(r, 'r')] : [ptr(i, 'i')], marks: [{ index: i, tone: 'active' }] })],
        }, { vars: vars(['sum', sum, 'warn'], ['r', r]) });
      }
    }
  }

  const output = JSON.stringify(results);
  b.push(26, `探索完了。${results.length} 件の三つ組が見つかった。`, {
    arrays: [arr(nums, { label: 'nums (sorted)' })],
  }, { vars: vars(['count', results.length, 'done']) });
  return b.done(output);
}

export const threeSum: Lesson = {
  id: '3sum',
  plate: 106,
  title: '3Sum',
  pattern: 'ソート＋2ポインタ',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '配列をソートし、1つ固定して残りを2ポインタで探索。重複をスキップして和0の三つ組を列挙する。',
  tags: ['two-pointers', 'sorting', 'array'],
  problem:
    '整数配列 nums が与えられる。合計が 0 になる 3 要素の組 [nums[i], nums[j], nums[k]] をすべて求めよ（i,j,k は異なる）。解の重複は許さない。',
  inputSpec: 'カンマまたは空白区切りの整数列。例: -1, 0, 1, 2, -1, -4',
  outputSpec: '和が 0 の三つ組の配列（各組は昇順、重複なし）を JSON で返す。',
  constraints: [
    '3 <= nums.length <= 3000（可視化入力は 12 個まで）',
    '-10^5 <= nums[i] <= 10^5',
  ],
  applicability: [
    '3 要素の和の条件を満たす組を列挙したいとき。',
    'ソート後に2ポインタで線形探索できる形に帰着できるとき。',
  ],
  counterexamples: [
    '組ではなく存在判定だけなら途中で打ち切れる。',
    '和が 0 以外の任意ターゲットでも同様だが、ターゲットを引数化する。',
  ],
  insight:
    'ソートすると、1 要素を固定したとき残り2つは「和が -nums[i] になるペア」問題になる。左右ポインタを狭めるだけで全候補を走査でき、同じ値をスキップすれば重複解を自然に除ける。',
  pitfalls: [
    'i, l, r それぞれで重複スキップをしないと同じ三つ組が量産される。',
    '合計が 0 のときは l と r を両方動かす必要がある。',
  ],
  complexity: {
    time: 'O(n^2)',
    space: 'O(1)',
    note: 'ソート O(n log n) + 各 i について O(n) の2ポインタ。出力を除く追加空間は定数。',
  },
  defaultInput: '-1, 0, 1, 2, -1, -4',
  presets: [
    { label: '基本', input: '-1, 0, 1, 2, -1, -4' },
    { label: '解なし', input: '0, 1, 1' },
    { label: '全ゼロ', input: '0, 0, 0, 0' },
  ],
  code: {
    ts: `function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const res: number[][] = [];

  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1;
    let r = nums.length - 1;

    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      if (sum === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        const lv = nums[l];
        const rv = nums[r];
        while (l < r && nums[l] === lv) l++;
        while (l < r && nums[r] === rv) r--;
      } else if (sum < 0) {
        l++;
      } else {
        r--;
      }
    }
  }

  return res;
}`,
    python: `def three_sum(nums):
    nums.sort()
    res = []

    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l = i + 1
        r = len(nums) - 1

        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total == 0:
                res.append([nums[i], nums[l], nums[r]])
                lv = nums[l]
                rv = nums[r]
                while l < r and nums[l] == lv:
                    l += 1
                while l < r and nums[r] == rv:
                    r -= 1
            elif total < 0:
                l += 1
            else:
                r -= 1

    return res`,
    go: `func threeSum(nums []int) [][]int {
	sort.Ints(nums)
	res := [][]int{}

	for i := 0; i < len(nums)-2; i++ {
		if i > 0 && nums[i] == nums[i-1] {
			continue
		}
		l := i + 1
		r := len(nums) - 1

		for l < r {
			sum := nums[i] + nums[l] + nums[r]
			if sum == 0 {
				res = append(res, []int{nums[i], nums[l], nums[r]})
				lv := nums[l]
				rv := nums[r]
				for l < r && nums[l] == lv {
					l++
				}
				for l < r && nums[r] == rv {
					r--
				}
			} else if sum < 0 {
				l++
			} else {
				r--
			}
		}
	}

	return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '-1, 0, 1, 2, -1, -4', expect: '[[-1,-1,2],[-1,0,1]]' },
    { label: '解なし', input: '0, 1, 1', expect: '[]' },
    { label: '全ゼロ', input: '0, 0, 0', expect: '[[0,0,0]]' },
  ],
};
