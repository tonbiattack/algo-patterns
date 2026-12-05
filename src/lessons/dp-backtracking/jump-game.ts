import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function canJump(nums: number[]): boolean {
  let farthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false;
    const reach = i + nums[i];
    if (reach > farthest) farthest = reach;
    if (farthest >= nums.length - 1) return true;
  }
  return true;
}`;

const CODE_PYTHON = `def can_jump(nums: list[int]) -> bool:
    farthest = 0
    for i in range(len(nums)):
        if i > farthest:
            return False
        reach = i + nums[i]
        if reach > farthest:
            farthest = reach
        if farthest >= len(nums) - 1:
            return True
    return True`;

const CODE_GO = `func canJump(nums []int) bool {
  farthest := 0
  for i := 0; i < len(nums); i++ {
    if i > farthest {
      return false
    }
    reach := i + nums[i]
    if reach > farthest {
      farthest = reach
    }
    if farthest >= len(nums)-1 {
      return true
    }
  }
  return true
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { name: 'nums', min: 1, max: 12 });
  for (const n of nums) {
    if (!Number.isInteger(n)) throw new InputError('nums は整数で入力してください。');
    if (n < 0) throw new InputError('nums の各値は 0 以上にしてください。');
    if (n > 20) throw new InputError('各値は 20 以下にしてください。');
  }
  return nums;
}

export const jumpGame: Lesson = {
  id: 'jump-game',
  plate: 99,
  title: 'ジャンプゲーム',
  pattern: '貪欲法 — 到達可能な最遠点を伸ばす',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '各位置から届く最遠点を左から更新する。今いる位置が最遠点を超えたら詰み、最後まで届けば成功。',
  tags: ['貪欲法', '配列', '到達可能性'],
  problem:
    '各要素がその位置から進める最大ジャンプ長を表す配列 nums が与えられる。先頭から最後の要素へ到達できるかどうかを、到達可能な範囲を更新しながら判定せよ。',
  inputSpec: '数列（カンマ区切り）（例: 2, 3, 1, 1, 4）',
  outputSpec: '到達できるなら true、できなければ false',
  constraints: ['1 ≤ nums.length ≤ 12（図示のため）', '0 ≤ nums[i] ≤ 20'],
  applicability: [
    '前から順に「今どこまで届くか」だけで判定できる',
    '局所的に最遠を伸ばす貪欲が全体の到達可否と一致する',
    'DP テーブルを持たず O(1) 追加メモリで済ませたい',
  ],
  counterexamples: [
    '最小ジャンプ回数を求めたいなら別の貪欲/DP（BFS 的な層）になる',
    '負の移動やコスト付き移動があるとこの単純な最遠更新では足りない',
    'ちょうど到達する経路そのものが必要なら別の復元が要る',
  ],
  insight:
    '位置 i に立てるなら i+nums[i] まで行ける。今まで到達可能な範囲の中で farthest を最大化し続ければ十分。i が farthest を超えた瞬間、その先は永遠に届かない。',
  pitfalls: [
    '今の位置 i 自体に届かない（i > farthest）ケースを先に弾く',
    'farthest が最後尾以上になったら早期に true を返してよい',
    '長さ 1 の配列は既にゴールにいるので true',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '配列を 1 回なめるだけ。' },
  bruteForce: {
    name: '各位置から全ジャンプを DFS',
    time: 'O(2^n) 最悪',
    space: 'O(n)',
    description: '可能なジャンプ先をすべて試すと分岐が増える。',
  },
  defaultInput: '2, 3, 1, 1, 4',
  presets: [
    { label: '基本（到達可）', input: '2, 3, 1, 1, 4' },
    { label: '到達不可', input: '3, 2, 1, 0, 4' },
    { label: 'ゼロだけ', input: '0' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    const builder = new TraceBuilder();
    let farthest = 0;

    const frame = (i: number, caption: string) => ({
      arrays: [
        arr(nums, {
          label: 'nums（ジャンプ長）',
          pointers: i >= 0 && i < nums.length ? [ptr(i, 'i')] : [],
          marks: nums.map((_, k) => ({
            index: k,
            tone:
              k === i
                ? ('active' as const)
                : k <= farthest
                  ? ('done' as const)
                  : ('muted' as const),
          })),
          ranges: farthest >= 0 ? [{ from: 0, to: Math.min(farthest, nums.length - 1), tone: 'done' }] : undefined,
        }),
      ],
      caption,
    });

    builder.push(1, '最遠到達点 farthest = 0 から始める', frame(-1, '初期化'), {
      vars: vars(['farthest', farthest]),
    });

    for (let i = 0; i < nums.length; i++) {
      builder.push(2, `位置 ${i}（値 ${nums[i]}）を見る`, frame(i, `i=${i}`), {
        vars: vars(['i', i], ['nums[i]', nums[i]], ['farthest', farthest]),
      });
      if (i > farthest) {
        builder.push(3, `i=${i} が farthest=${farthest} を超えた。ここには届かない`, frame(i, '詰み'), {
          vars: vars(['i', i], ['farthest', farthest], ['答え', 'false', 'warn']),
        });
        return builder.done('false');
      }
      const reach = i + nums[i];
      builder.push(4, `ここから届く範囲は ${i} + ${nums[i]} = ${reach}`, frame(i, '到達範囲'), {
        vars: vars(['reach', reach, 'compare']),
      });
      if (reach > farthest) {
        farthest = reach;
        builder.push(5, `farthest を ${farthest} に更新`, frame(i, '最遠更新'), {
          vars: vars(['farthest', farthest, 'active']),
        });
      }
      if (farthest >= nums.length - 1) {
        builder.push(6, `farthest が最後尾 ${nums.length - 1} 以上になったので到達可能`, frame(i, 'ゴール到達'), {
          vars: vars(['farthest', farthest], ['答え', 'true', 'done']),
        });
        return builder.done('true');
      }
    }

    builder.push(8, 'ループを抜けた（最後尾まで確認）', frame(nums.length - 1, '完了'), {
      vars: vars(['答え', 'true', 'done']),
    });
    return builder.done('true');
  },
  cases: [
    { label: '到達可', input: '2, 3, 1, 1, 4', expect: 'true' },
    { label: '到達不可', input: '3, 2, 1, 0, 4', expect: 'false' },
    { label: 'ゼロだけ', input: '0', expect: 'true' },
    { label: '先頭ゼロ', input: '0, 1', expect: 'false' },
  ],
  related: ['climb-stairs', 'unique-paths'],
};

