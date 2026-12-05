import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function countWithoutFour(n: number): number {
  const s = String(n);
  const len = s.length;
  const dp: number[][] = Array.from({ length: len + 1 }, () => [0, 0]);
  dp[len][0] = 1;
  dp[len][1] = 1;
  for (let pos = len - 1; pos >= 0; pos--) {
    const limit = Number(s[pos]);
    for (let tight = 0; tight <= 1; tight++) {
      const maxDigit = tight === 1 ? limit : 9;
      let total = 0;
      for (let d = 0; d <= maxDigit; d++) {
        if (d === 4) continue;
        const nextTight = tight === 1 && d === limit ? 1 : 0;
        total += dp[pos + 1][nextTight];
      }
      dp[pos][tight] = total;
    }
  }
  return dp[0][1] - 1;
}

countWithoutFour(35);`;

const CODE_PYTHON = `def count_without_four(n):
    s = str(n)
    length = len(s)
    dp = [[0, 0] for _ in range(length + 1)]
    dp[length][0] = 1
    dp[length][1] = 1
    for pos in range(length - 1, -1, -1):
        limit = int(s[pos])
        for tight in (0, 1):
            max_digit = limit if tight == 1 else 9
            total = 0
            for d in range(0, max_digit + 1):
                if d == 4:
                    continue
                next_tight = 1 if (tight == 1 and d == limit) else 0
                total += dp[pos + 1][next_tight]
            dp[pos][tight] = total
    return dp[0][1] - 1


count_without_four(35)`;

const CODE_GO = `func countWithoutFour(n int) int {
  s := []byte(fmt.Sprint(n))
  length := len(s)
  dp := make([][2]int, length+1)
  dp[length][0] = 1
  dp[length][1] = 1
  for pos := length - 1; pos >= 0; pos-- {
    limit := int(s[pos] - '0')
    for tight := 0; tight <= 1; tight++ {
      maxDigit := 9
      if tight == 1 {
        maxDigit = limit
      }
      total := 0
      for d := 0; d <= maxDigit; d++ {
        if d == 4 {
          continue
        }
        nextTight := 0
        if tight == 1 && d == limit {
          nextTight = 1
        }
        total += dp[pos+1][nextTight]
      }
      dp[pos][tight] = total
    }
  }
  return dp[0][1] - 1
}

// 使用例: countWithoutFour(35) は 31 を返す`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'n' });
  if (n < 1) throw new InputError('n は 1 以上にしてください。');
  if (n > 9999) throw new InputError('図で追えるように、n は 9999 以下にしてください。');
  return n;
}

export const digitDp: Lesson = {
  id: 'digit-dp',
  plate: 84,
  title: '桁 DP（4 を含まない数）',
  pattern: 'DP（桁）',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary: '上位桁から tight 制約を持って数え上げ、4 を含まない数の個数を求める。',
  tags: ['桁 DP', '数え上げ', '動的計画法'],
  problem:
    '1 以上 n 以下の整数のうち、10 進表記に数字 4 を 1 つも含まないものはいくつあるか。n を文字列として見て上位桁から決め、上限に張り付いているか（tight）を状態にして数える。',
  inputSpec: '上限 n（1〜9999 の整数）',
  outputSpec: '4 を含まない数の個数（1 以上 n 以下）',
  constraints: ['1 ≤ n ≤ 9999', '0 も候補に含めて数え、最後に 0 を除く'],
  applicability: [
    '「n 以下」で桁ごとの制約がある数え上げ',
    '上限に張り付くかどうか（tight）で遷移が決まる',
  ],
  counterexamples: [
    '制約が桁同士の複雑な依存（隣接桁の差など）になると状態を増やす必要がある',
    'n が非常に大きい場合は桁数に比例するが、状態設計が難しくなる',
  ],
  insight:
    '上位桁から決めると、tight=1 のときだけ現在桁は n の桁までに制限される。桁 4 を禁止し、残りの組合せ数を下位桁の DP から足し合わせる。',
  pitfalls: [
    'tight のときだけ上限が limit になる（tight が外れたら 0〜9）',
    '0 を「数」として数えてしまうので、最終結果から 1 引く',
  ],
  complexity: { time: 'O(D * 10)', space: 'O(D)', note: 'D は桁数。各桁で tight 2 状態×最大 10 通り。' },
  bruteForce: {
    name: '1 から n まで走査して判定',
    time: 'O(n * D)',
    space: 'O(1)',
    description: '各数を文字列化して 4 を含むか調べる。n が大きいと遅い。',
  },
  defaultInput: '35',
  presets: [
    { label: '基本', input: '35' },
    { label: '境界', input: '4' },
    { label: '3 桁', input: '123' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n = parse(raw);
    const s = String(n);
    const len = s.length;
    const dp: number[][] = Array.from({ length: len + 1 }, () => [0, 0]);
    dp[len][0] = 1;
    dp[len][1] = 1;
    const t = new TraceBuilder();

    const frame = (pos: number, tight: number, caption: string) => {
      const rowLabels = Array.from({ length: len + 1 }, (_, i) => `pos=${i}`);
      const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' }[] = [];
      for (let i = len; i >= 0; i--) {
        if (i > pos) {
          marks.push({ row: i, col: 0, tone: 'done' });
          marks.push({ row: i, col: 1, tone: 'done' });
        }
      }
      if (pos >= 0 && pos <= len) marks.push({ row: pos, col: tight, tone: 'active' });
      return {
        arrays: [arr(s.split(''), { label: 'n の桁' })],
        table: table(dp, { label: 'dp[pos][tight]（tight: 0=自由, 1=上限一致）', rowLabels, colLabels: ['tight=0', 'tight=1'], marks }),
        caption,
      };
    };

    t.push(4, '末尾（pos=len）の空文字は 1 通りとして初期化する。', frame(len, 0, '初期状態'), {
      vars: vars(['n', n], ['len', len]),
    });
    t.push(5, 'tight=0/1 どちらも空の残りは 1 通り。', frame(len, 1, '基底ケース'), {
      vars: vars(['dp[len][0]', 1], ['dp[len][1]', 1]),
    });

    for (let pos = len - 1; pos >= 0; pos--) {
      const limit = Number(s[pos]);
      for (let tight = 0; tight <= 1; tight++) {
        const maxDigit = tight === 1 ? limit : 9;
        let total = 0;
        t.push(8, `pos=${pos}（桁=${s[pos]}）tight=${tight} を計算する。上限は ${maxDigit}。`, frame(pos, tight, `pos=${pos}, tight=${tight}`), {
          vars: vars(['pos', pos], ['tight', tight], ['maxDigit', maxDigit]),
        });
        for (let d = 0; d <= maxDigit; d++) {
          if (d === 4) continue;
          const nextTight = tight === 1 && d === limit ? 1 : 0;
          total += dp[pos + 1][nextTight];
        }
        t.push(17, `0〜${maxDigit} のうち 4 以外を置ける。合計 ${total} 通り。`, frame(pos, tight, `dp[${pos}][${tight}] = ${total}`), {
          vars: vars(['total', total, 'compare']),
          detail: 'd==4 は禁止。tight が維持されるのは上限ちょうどを選んだときだけ。',
        });
        dp[pos][tight] = total;
      }
    }

    const ans = dp[0][1] - 1;
    t.push(20, `0 を除くので dp[0][1] - 1 = ${dp[0][1]} - 1 = ${ans}。`, frame(0, 1, '完了'), {
      vars: vars(['答え', ans, 'done']),
    });
    return t.done(String(ans));
  },
  cases: [
    { label: '境界 4', input: '4', expect: '3' },
    { label: '基本', input: '35', expect: '31' },
    { label: '1 桁', input: '9', expect: '8' },
    { label: '3 桁', input: '123', expect: '102' },
  ],
  related: ['climb-stairs', 'knapsack'],
};
