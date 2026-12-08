import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function robLinear(nums: number[]): number {
  let prev2 = 0;
  let prev1 = 0;

  for (const value of nums) {
    const current = Math.max(prev1, prev2 + value);
    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}

function rob(nums: number[]): number {
  if (nums.length === 1) return nums[0];
  const skipLast = robLinear(nums.slice(0, nums.length - 1));
  const skipFirst = robLinear(nums.slice(1));
  return Math.max(skipLast, skipFirst);
}`;

const CODE_PYTHON = `def rob_linear(nums: list[int]) -> int:
    prev2 = 0
    prev1 = 0

    for value in nums:
        current = max(prev1, prev2 + value)
        prev2 = prev1
        prev1 = current

    return prev1


def rob(nums: list[int]) -> int:
    if len(nums) == 1:
        return nums[0]
    skip_last = rob_linear(nums[:-1])
    skip_first = rob_linear(nums[1:])
    return max(skip_last, skip_first)`;

const CODE_GO = `func robLinear(nums []int) int {
    prev2, prev1 := 0, 0

    for _, value := range nums {
        current := prev1
        if prev2+value > current {
            current = prev2 + value
        }
        prev2 = prev1
        prev1 = current
    }

    return prev1
}

func rob(nums []int) int {
    if len(nums) == 1 {
        return nums[0]
    }
    skipLast := robLinear(nums[:len(nums)-1])
    skipFirst := robLinear(nums[1:])
    if skipLast > skipFirst {
        return skipLast
    }
    return skipFirst
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { name: '金額', min: 0, max: 999 });
  if (nums.length === 0) throw new InputError('家を 1 軒以上入力してください。');
  if (nums.length > 8) throw new InputError('図で追えるように、家は 8 軒以下にしてください。');
  return nums;
}

export const houseRobberII: Lesson = {
  id: 'house-robber-ii',
  plate: 160,
  title: '円環の家で盗む最大額',
  pattern: '円環を2通りに分ける',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '円環では先頭と末尾が隣り合う。末尾を除く直線ケースと先頭を除く直線ケースの大きい方が答えになる。',
  tags: ['動的計画法', '円環', '場合分け'],
  problem:
    '家が円環状に並んでおり、各家には金額がある。隣り合う家は同時に選べない。さらに先頭と末尾も隣り合うとき、選んだ金額の合計の最大値を求めよ。',
  inputSpec: '家ごとの金額（カンマ区切り、0〜999、1〜8 軒）',
  outputSpec: '合計の最大値',
  constraints: ['1 ≤ 家の数 ≤ 8', '各金額は 0〜999', '隣り合う家を同時に選べない', '先頭と末尾も隣り合う'],
  applicability: [
    '直線版の House Robber を既に解ける（隣接制約のみの 1 次元 DP）',
    '円環の制約が「先頭と末尾が同時に選べない」1 箇所だけ',
    '制約の衝突箇所を固定すると、問題が直線版に分解できる',
  ],
  counterexamples: [
    '隣接以外にも制約が多数あると、2 通りの分解では足りない',
    '選んだ家の集合そのものを全列挙したいなら、別の復元が必要',
    '家が直線なら分解不要で、普通の House Robber でよい',
  ],
  insight:
    '先頭と末尾は同時に使えない。だから最適解は「末尾を使わない」か「先頭を使わない」のどちらかに必ず入る。それぞれは直線版 House Robber なので、2 回解いて大きい方を取ればよい。',
  pitfalls: [
    '1 軒だけのときはその金額が答え。スライスが空になる分岐を忘れない',
    '円環のまま 1 回 DP しても、先頭と末尾の衝突を正しく扱えない',
    '2 回の DP は独立。prev2/prev1 は毎回リセットする',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '直線 DP を 2 回行うが、保持する状態は各回 2 つだけ。' },
  bruteForce: {
    name: '全ての選び方を列挙して隣接・先頭末尾をチェック',
    time: 'O(n * 2^n)',
    space: 'O(n)',
    description: '全部分集合を試して制約違反を捨てる。n が増えると急激に増える。',
  },
  defaultInput: '2, 3, 2',
  presets: [
    { label: '基本', input: '2, 3, 2' },
    { label: '先頭を取る', input: '1, 2, 3, 1' },
    { label: '1 軒', input: '5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    const builder = new TraceBuilder();

    const frame = (index: number, lo: number, hi: number, caption: string) => ({
      arrays: [
        arr(nums, {
          label: 'nums（円環の家）',
          pointers: index >= 0 ? [ptr(index, 'i')] : [],
          marks: nums
            .map((_, i) => {
              if (i === index) return { index: i, tone: 'active' as const };
              if (i < lo || i > hi) return { index: i, tone: 'muted' as const };
              return { index: i, tone: 'done' as const };
            })
            .filter((mark) => index >= 0 || mark.tone === 'muted'),
        }),
      ],
      caption,
    });

    const robLinear = (lo: number, hi: number, caseLabel: string): number => {
      let prev2 = 0;
      let prev1 = 0;
      builder.push(
        2,
        `${caseLabel}: 直線区間 [${lo}..${hi}] を DP する`,
        frame(-1, lo, hi, `${caseLabel} の開始`),
        { vars: vars(['prev2', 0], ['prev1', 0]) },
      );
      builder.push(3, 'prev1 = 0, prev2 = 0 で初期化', frame(-1, lo, hi, '直前 2 つを用意'), {
        vars: vars(['prev2', 0], ['prev1', 0]),
      });

      for (let i = lo; i <= hi; i++) {
        const value = nums[i];
        builder.push(5, `家 ${i}（金額 ${value}）を見る`, frame(i, lo, hi, '選ぶか選ばないかを比べる'), {
          vars: vars(['i', i], ['value', value]),
        });

        const take = prev2 + value;
        const skip = prev1;
        const current = Math.max(skip, take);

        builder.push(
          6,
          `選ばない ${skip} と、選ぶ ${prev2} + ${value} = ${take} を比べる`,
          frame(i, lo, hi, take >= skip ? '選ぶ方が大きい' : '選ばない方が大きい'),
          { vars: vars(['選ばない', skip], ['選ぶ', take, 'compare']) },
        );
        builder.push(7, 'prev2 を prev1 にずらす', frame(i, lo, hi, '状態を 1 つ進める'), {
          vars: vars(['prev2', prev1]),
        });
        builder.push(8, `prev1 を ${current} に更新する`, frame(i, lo, hi, `区間内の最大は ${current}`), {
          vars: vars(['prev1', current, 'done'], ['current', current, 'active']),
        });

        prev2 = prev1;
        prev1 = current;
      }

      builder.push(11, `${caseLabel} の結果は ${prev1}`, frame(-1, lo, hi, 'この直線ケース終了'), {
        vars: vars(['結果', prev1, 'done']),
      });
      return prev1;
    };

    if (nums.length === 1) {
      builder.push(15, '家が 1 軒だけなので、その金額が答え', frame(0, 0, 0, '1 軒だけ'), {
        vars: vars(['答え', nums[0], 'done']),
      });
      return builder.done(String(nums[0]));
    }

    builder.push(15, '円環なので先頭と末尾は同時に選べない。2 通りに分ける。', frame(-1, 0, nums.length - 1, '円環を分解'), {
      vars: vars(['n', nums.length]),
    });

    const skipLast = robLinear(0, nums.length - 2, 'ケースA: 末尾を除く');
    builder.push(16, `ケースA（末尾を除く）の最大は ${skipLast}`, frame(-1, 0, nums.length - 2, 'ケースA 完了'), {
      vars: vars(['skipLast', skipLast, 'done']),
    });

    const skipFirst = robLinear(1, nums.length - 1, 'ケースB: 先頭を除く');
    builder.push(17, `ケースB（先頭を除く）の最大は ${skipFirst}`, frame(-1, 1, nums.length - 1, 'ケースB 完了'), {
      vars: vars(['skipFirst', skipFirst, 'done']),
    });

    const ans = Math.max(skipLast, skipFirst);
    builder.push(18, `max(${skipLast}, ${skipFirst}) = ${ans} が答え`, frame(-1, 0, nums.length - 1, '2 通りの大きい方'), {
      vars: vars(['答え', ans, 'done']),
    });

    return builder.done(String(ans));
  },
  cases: [
    { label: '基本', input: '2, 3, 2', expect: '3' },
    { label: '先頭を取る', input: '1, 2, 3, 1', expect: '4' },
    { label: '1 軒', input: '5', expect: '5' },
    { label: '2 軒', input: '2, 1', expect: '2' },
  ],
  related: ['house-robber', 'climb-stairs'],
};
