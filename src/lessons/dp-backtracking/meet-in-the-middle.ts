import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function countSubsetSum(nums: number[], target: number): number {
  const mid = Math.floor(nums.length / 2);
  const left = nums.slice(0, mid);
  const right = nums.slice(mid);

  function sums(arr: number[]): number[] {
    const res: number[] = [0];
    for (const x of arr) {
      const size = res.length;
      for (let i = 0; i < size; i++) res.push(res[i] + x);
    }
    return res;
  }

  const ls = sums(left);
  const rs = sums(right);
  const freq = new Map<number, number>();
  for (const v of rs) freq.set(v, (freq.get(v) ?? 0) + 1);
  let ans = 0;
  for (const v of ls) ans += freq.get(target - v) ?? 0;
  return ans;
}

countSubsetSum([1, 2, 3, 4], 5);`;

const CODE_PYTHON = `def count_subset_sum(nums, target):
    mid = len(nums) // 2
    left = nums[:mid]
    right = nums[mid:]

    def sums(arr):
        res = [0]
        for x in arr:
            size = len(res)
            for i in range(size):
                res.append(res[i] + x)
        return res

    ls = sums(left)
    rs = sums(right)
    freq = {}
    for v in rs:
        freq[v] = freq.get(v, 0) + 1
    ans = 0
    for v in ls:
        ans += freq.get(target - v, 0)
    return ans


count_subset_sum([1, 2, 3, 4], 5)`;

const CODE_GO = `func countSubsetSum(nums []int, target int) int {
  mid := len(nums) / 2
  left := nums[:mid]
  right := nums[mid:]

  sums := func(arr []int) []int {
    res := []int{0}
    for _, x := range arr {
      size := len(res)
      for i := 0; i < size; i++ {
        res = append(res, res[i]+x)
      }
    }
    return res
  }

  ls := sums(left)
  rs := sums(right)
  freq := map[int]int{}
  for _, v := range rs {
    freq[v]++
  }
  ans := 0
  for _, v := range ls {
    ans += freq[target-v]
  }
  return ans
}

// 使用例: countSubsetSum([]int{1, 2, 3, 4}, 5) は 2 を返す`;

interface Input {
  nums: number[];
  target: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「数列 | 目標値」の形式です（例: 1, 2, 3, 4 | 5）。');
  }
  const nums = parseNumberList(parts[0], { min: 1, max: 20, name: '数列' });
  if (nums.some((v) => Math.abs(v) > 100)) {
    throw new InputError('各値は -100〜100 の範囲にしてください。');
  }
  const targetParts = parts[1].trim();
  if (!/^-?\d+$/.test(targetParts)) throw new InputError('目標値は整数で入力してください。');
  const target = Number(targetParts);
  if (Math.abs(target) > 2000) throw new InputError('目標値は -2000〜2000 の範囲にしてください。');
  return { nums, target };
}

function enumSums(arrNums: number[]): number[] {
  const res: number[] = [0];
  for (const x of arrNums) {
    const size = res.length;
    for (let i = 0; i < size; i++) res.push(res[i] + x);
  }
  return res;
}

export const meetInTheMiddle: Lesson = {
  id: 'meet-in-the-middle',
  plate: 87,
  title: 'Meet in the Middle',
  pattern: '半分全列挙',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary: '配列を半分に分けて部分和を列挙し、組み合わせ数を数える。',
  tags: ['半分全列挙', '部分和', 'ハッシュ'],
  problem:
    '整数列 nums と目標値 target が与えられる。nums の部分集合のうち、要素の和がちょうど target になるものはいくつあるか。配列を左右に分け、それぞれの全部分和を列挙して突き合わせる。',
  inputSpec: '数列 | 目標値（数列 1〜20 個、各値 -100〜100、目標値 -2000〜2000）',
  outputSpec: '和が target になる部分集合の個数（整数）',
  constraints: ['数列は 1〜20 個', '各値は -100〜100', '空集合も候補（和は 0）'],
  applicability: [
    'n が 40 程度までで 2^n 全列挙は重いが 2^(n/2) なら可能',
    '左右の結果をハッシュで突き合わせられる',
  ],
  counterexamples: [
    'n が小さいなら普通の全列挙で十分',
    '和の種類が多すぎてメモリが厳しい場合は別工夫が要る',
  ],
  insight:
    '2^n 通りをそのまま調べず、半分ずつ 2^(n/2) 通りに分ける。右半分の和の出現回数を Map に持てば、左の各和 v に対して target-v の個数を足すだけで数えられる。',
  pitfalls: [
    '空集合（和 0）を両側の列挙に含める',
    '右半分の和は重複することがあるので個数を数える',
  ],
  complexity: { time: 'O(2^(n/2) * n)', space: 'O(2^(n/2))', note: 'n を半分にすることで全列挙 2^n を平方根に落とす。' },
  bruteForce: {
    name: '全部分集合を列挙',
    time: 'O(2^n * n)',
    space: 'O(n)',
    description: 'すべての部分集合を作って和を調べる。n が大きいと指数的に遅い。',
  },
  defaultInput: '1, 2, 3, 4 | 5',
  presets: [
    { label: '基本', input: '1, 2, 3, 4 | 5' },
    { label: '空集合', input: '1, 2, 3 | 0' },
    { label: '負数あり', input: '-2, -1, 0, 1, 2 | 0' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { nums, target } = parse(raw);
    const t = new TraceBuilder();
    const mid = Math.floor(nums.length / 2);
    const left = nums.slice(0, mid);
    const right = nums.slice(mid);

    t.push(2, `配列を左右に分ける（mid=${mid}）。`, {
      arrays: [
        arr(nums, { label: 'nums', ranges: [{ from: 0, to: Math.max(0, mid - 1), label: 'left', tone: 'active' }, { from: mid, to: nums.length - 1, label: 'right', tone: 'compare' }] }),
      ],
      caption: '分割',
    }, { vars: vars(['mid', mid], ['target', target]) });

    const ls = enumSums(left);
    t.push(15, `左半分の部分和を列挙した（${ls.length} 通り）。`, {
      arrays: [arr(left, { label: 'left' }), arr(ls.slice(0, 16).map(String), { label: 'left sums（先頭16件）' })],
      caption: '左の列挙',
    }, { vars: vars(['leftCount', ls.length, 'active']) });

    const rs = enumSums(right);
    t.push(16, `右半分の部分和を列挙した（${rs.length} 通り）。`, {
      arrays: [arr(right, { label: 'right' }), arr(rs.slice(0, 16).map(String), { label: 'right sums（先頭16件）' })],
      caption: '右の列挙',
    }, { vars: vars(['rightCount', rs.length, 'active']) });

    const freq = new Map<number, number>();
    for (const v of rs) freq.set(v, (freq.get(v) ?? 0) + 1);
    t.push(18, '右半分の和の出現回数を Map に数える。', {
      arrays: [arr(rs.slice(0, 16).map(String), { label: 'right sums（先頭16件）' })],
      caption: '頻度表を作成',
    }, { vars: vars(['種類数', freq.size]) });

    let ans = 0;
    for (const v of ls) {
      const need = target - v;
      const c = freq.get(need) ?? 0;
      if (c > 0) {
        ans += c;
        t.push(21, `左の和 ${v} に対し target-v=${need} が ${c} 件ある。ans=${ans}。`, {
          arrays: [arr(ls.slice(0, 16).map(String), { label: 'left sums（先頭16件）' })],
          caption: '突き合わせ',
        }, { vars: vars(['v', v], ['need', need], ['count', c], ['ans', ans, 'done']) });
      }
    }

    t.push(22, `和が ${target} になる部分集合は ${ans} 個。`, {
      arrays: [arr(nums, { label: 'nums' })],
      caption: '完了',
    }, { vars: vars(['答え', ans, 'done']) });
    return t.done(String(ans));
  },
  cases: [
    { label: '空集合', input: '1, 2, 3 | 0', expect: '1' },
    { label: '基本', input: '1, 2, 3, 4 | 5', expect: '2' },
    { label: '負数あり', input: '-2, -1, 0, 1, 2 | 0', expect: '8' },
    { label: '一致なし', input: '5, 6 | 1', expect: '0' },
  ],
  related: ['subsets', 'combination-sum'],
};
