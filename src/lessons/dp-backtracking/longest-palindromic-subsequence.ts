import type { Lesson } from '../../engine/lesson';
import { link, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function longestPalindromeSubseq(s: string): number {
  const n = s.length;
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = 1;
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      if (s[i] === s[j]) {
        dp[i][j] = len === 2 ? 2 : dp[i + 1][j - 1] + 2;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
      }
    }
  }
  return n === 0 ? 0 : dp[0][n - 1];
}`;

const CODE_PYTHON = `def longest_palindrome_subseq(s: str) -> int:
    n = len(s)
    dp = [[0] * n for _ in range(n)]
    for i in range(n):
        dp[i][i] = 1
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            if s[i] == s[j]:
                dp[i][j] = 2 if length == 2 else dp[i + 1][j - 1] + 2
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])
    return 0 if n == 0 else dp[0][n - 1]`;

const CODE_GO = `func longestPalindromeSubseq(s string) int {
  n := len(s)
  if n == 0 {
    return 0
  }
  dp := make([][]int, n)
  for i := range dp {
    dp[i] = make([]int, n)
    dp[i][i] = 1
  }
  for length := 2; length <= n; length++ {
    for i := 0; i+length-1 < n; i++ {
      j := i + length - 1
      if s[i] == s[j] {
        if length == 2 {
          dp[i][j] = 2
        } else {
          dp[i][j] = dp[i+1][j-1] + 2
        }
      } else {
        if dp[i+1][j] > dp[i][j-1] {
          dp[i][j] = dp[i+1][j]
        } else {
          dp[i][j] = dp[i][j-1]
        }
      }
    }
  }
  return dp[0][n-1]
}`;

function parse(raw: string): string {
  const s = parseText(raw, { name: '文字列', min: 1, max: 10, allowSpace: false });
  if (!/^[A-Za-z]+$/.test(s)) {
    throw new InputError('文字列は英字だけで入力してください（図で追いやすくするため）。');
  }
  return s.toUpperCase();
}

export const longestPalindromicSubsequence: Lesson = {
  id: 'longest-palindromic-subsequence',
  plate: 95,
  title: '最長回文部分列',
  pattern: 'DP（区間）— 両端から縮める',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '区間 [i, j] の最長回文部分列長を、両端が一致するかどうかで内側の答えから決める。',
  tags: ['動的計画法', '回文', '区間DP', '部分列'],
  problem:
    '文字列 s が与えられる。s の部分列（順序を保って文字を抜き出した列）のうち、回文になっているものの最長の長さを求めよ。連続している必要はない。',
  inputSpec: '文字列 s（英字 1〜10 文字。例: BBABCBCAB）',
  outputSpec: '最長回文部分列の長さ',
  constraints: ['1 ≤ |s| ≤ 10（図示のため）', '英字のみ', '部分列は連続でなくてよい'],
  applicability: [
    '両端の文字を比べると、内側の区間という小問題に落ちる',
    '区間の長さを短い順に埋められる',
    '部分列（連続でない）を扱う',
  ],
  counterexamples: [
    '連続した回文「部分文字列」を求めるなら、区間 DP ではなく中心展開や別の DP になる',
    '最長回文そのもの（文字列）を返すには復元が必要。長さだけならこの表で足りる',
    '文字列が非常に長いと O(n^2) の表が重い',
  ],
  insight:
    's[i] == s[j] なら両端を採用できて dp[i][j] = dp[i+1][j-1] + 2。違えばどちらか一方を捨てた max(dp[i+1][j], dp[i][j-1])。区間が短い順に埋めると内側は既に分かっている。',
  pitfalls: [
    '長さ 1 の区間は 1。長さ 2 で一致したときは 2（内側が空）',
    'i は後ろから回すか、len を伸ばす順で回す必要がある（内側が先に埋まるように）',
    '部分列と部分文字列を混同しない',
  ],
  complexity: { time: 'O(n^2)', space: 'O(n^2)', note: '区間の数だけ埋める。' },
  bruteForce: {
    name: 'すべての部分列を列挙して回文判定',
    time: 'O(2^n * n)',
    space: 'O(n)',
    description: '部分列が指数個あり、現実的でない。',
  },
  defaultInput: 'BBABCBCAB',
  presets: [
    { label: '基本', input: 'BBABCBCAB' },
    { label: '全一致', input: 'AAAA' },
    { label: '1 文字', input: 'Z' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const s = parse(raw);
    const n = s.length;
    const dp: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    for (let i = 0; i < n; i++) dp[i][i] = 1;
    const labels = s.split('');
    const builder = new TraceBuilder();

    const frame = (i: number, j: number, tone: 'active' | 'done') => ({
      table: table(dp, {
        label: 'dp[i][j]（区間 i..j の最長回文部分列長）',
        rowLabels: labels,
        colLabels: labels,
        marks: i >= 0 && j >= 0 ? [{ row: i, col: j, tone }] : [],
        links: i >= 0 && j >= 0 && i < j
          ? (s[i] === s[j]
            ? [link(i, j, i + 1, j - 1, tone === 'done' ? 'done' : 'compare')]
            : [link(i, j, i + 1, j, 'compare'), link(i, j, i, j - 1, 'compare')])
          : [],
      }),
      caption: i >= 0 && j >= 0 ? `区間 [${i}=${s[i]}, ${j}=${s[j]}]` : '初期化',
    });

    builder.push(3, 'dp を 0 で初期化する', frame(-1, -1, 'active'), { vars: vars(['n', n]) });
    builder.push(4, '長さ 1 の区間は 1（1 文字は回文）', frame(0, 0, 'done'), {
      vars: vars(['dp[i][i]', 1]),
    });

    for (let len = 2; len <= n; len++) {
      builder.push(5, `区間長 len=${len} を埋める`, frame(-1, -1, 'active'), {
        vars: vars(['len', len]),
      });
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1;
        builder.push(7, `i=${i} (${s[i]}), j=${j} (${s[j]}) を比べる`, frame(i, j, 'active'), {
          vars: vars(['i', i], ['j', j], ['s[i]', s[i]], ['s[j]', s[j]]),
        });
        if (s[i] === s[j]) {
          dp[i][j] = len === 2 ? 2 : dp[i + 1][j - 1] + 2;
          builder.push(9, `一致: dp[${i}][${j}] = ${len === 2 ? 2 : `dp[${i + 1}][${j - 1}] + 2`} = ${dp[i][j]}`, frame(i, j, 'done'), {
            vars: vars(['dp[i][j]', dp[i][j], 'done']),
            detail: '両端を採用して内側の最長回文に 2 を足す。',
          });
        } else {
          dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
          builder.push(11, `不一致: max(dp[${i + 1}][${j}]=${dp[i + 1][j]}, dp[${i}][${j - 1}]=${dp[i][j - 1]}) = ${dp[i][j]}`, frame(i, j, 'done'), {
            vars: vars(['dp[i][j]', dp[i][j], 'done']),
            detail: 'どちらか一方の端を捨てた方が良い。',
          });
        }
      }
    }

    const ans = n === 0 ? 0 : dp[0][n - 1];
    builder.push(15, `答えは dp[0][${n - 1}] = ${ans}`, frame(0, n - 1, 'done'), {
      vars: vars(['答え', ans, 'done']),
    });
    return builder.done(String(ans));
  },
  cases: [
    { label: '基本', input: 'BBABCBCAB', expect: '7' },
    { label: '全一致', input: 'AAAA', expect: '4' },
    { label: '1 文字', input: 'Z', expect: '1' },
    { label: '回文なし増加', input: 'ABCDE', expect: '1' },
  ],
  related: ['lcs', 'knapsack'],
};
