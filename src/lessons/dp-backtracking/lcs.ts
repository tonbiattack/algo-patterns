import type { Lesson } from '../../engine/lesson';
import { link, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function lcs(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}

lcs('ABCBDAB', 'BDCABA');`;

const CODE_PYTHON = `def lcs(a: str, b: str) -> int:
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]


lcs('ABCBDAB', 'BDCABA')`;

const CODE_GO = `func lcs(a, b string) int {
  m, n := len(a), len(b)
  dp := make([][]int, m+1)
  for i := range dp {
    dp[i] = make([]int, n+1)
  }
  for i := 1; i <= m; i++ {
    for j := 1; j <= n; j++ {
      if a[i-1] == b[j-1] {
        dp[i][j] = dp[i-1][j-1] + 1
      } else if dp[i-1][j] > dp[i][j-1] {
        dp[i][j] = dp[i-1][j]
      } else {
        dp[i][j] = dp[i][j-1]
      }
    }
  }
  return dp[m][n]
}

// 使用例: lcs("ABCBDAB", "BDCABA") は 4 を返す`;

interface LcsInput {
  a: string;
  b: string;
}

function parse(raw: string): LcsInput {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「文字列 A | 文字列 B」の形式です（例: ABCBDAB | BDCABA）。');
  }
  const options = { min: 1, max: 10, name: '文字列', allowSpace: false };
  const a = parseText(parts[0], options);
  const b = parseText(parts[1], options);
  const invalid = [a, b].find((text) => !/^[A-Za-z]+$/.test(text));
  if (invalid) {
    throw new InputError(`文字列「${invalid}」は英字だけで入力してください（図で追いやすくするため）。`);
  }
  return { a: a.toUpperCase(), b: b.toUpperCase() };
}

export const lcs: Lesson = {
  id: 'lcs',
  plate: 31,
  title: '最長共通部分列',
  pattern: 'DP（2 次元）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '2 つの文字列から同じ順序で選べる文字の最大数を、先頭どうしの比較を表に積んで求める。',
  tags: ['動的計画法', 'LCS', '部分列'],
  problem:
    '2 つの文字列 a と b が与えられる。両方から文字を順序を保ったまま選んで作れる共通の文字列のうち、最長のものの長さを求めよ。文字は連続していなくてよい（部分列）。',
  inputSpec: '文字列 A | 文字列 B（英字、各 10 文字まで）',
  outputSpec: '最長共通部分列の長さ',
  constraints: ['文字列は英字のみ', '各部分列は順序を保つ', '連続している必要はない'],
  applicability: [
    '2 つの系列の「共通部分」を比べたい（diff、DNA 配列、編集距離の土台）',
    '先頭から 1 文字ずつ比べる形に分解できる',
    '最適解が部分問題の最適解から組み立てられる',
  ],
  counterexamples: [
    '連続した共通部分文字列を求めるなら、不一致のときに 0 に戻す別の漸化式になる（部分列ではない）',
    '文字の重複を許さず並べ替えで一致を見るなら、アナグラム判定であり LCS ではない',
  ],
  insight:
    'a の i 文字目と b の j 文字目が一致するなら、その 1 文字を使うのが得で、残りは i−1, j−1 の LCS。一致しないなら、どちらかを 1 文字捨てた 2 通りのうち大きい方。この 2 分岐だけで表が埋まる。',
  pitfalls: [
    'dp[i][j] の添字は「i 文字目まで」であること。a[i] ではなく a[i−1] を見る',
    '表の 0 行目・0 列目が 0 であることが再帰の基底',
    '部分列と部分文字列（連続）を混同すると漸化式を誤る',
  ],
  complexity: { time: 'O(mn)', space: 'O(mn)', note: '直前の行だけ残せば O(n) 空間でも計算できる。' },
  bruteForce: {
    name: 'すべての部分列を列挙して比較',
    time: 'O(2^m · 2^n)',
    space: 'O(m + n)',
    description: '片方の部分列をすべて作り、もう片方に含まれるか調べる。文字列が 10 文字を超えると現実的でない。',
  },
  defaultInput: 'ABCBDAB | BDCABA',
  presets: [
    { label: '基本', input: 'ABCBDAB | BDCABA' },
    { label: '一致', input: 'ABCD | ABCD' },
    { label: '共通なし', input: 'ABC | DEF' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { a, b } = parse(raw);
    const m = a.length;
    const n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    const rowLabels = ['∅', ...a.split('')];
    const colLabels = ['∅', ...b.split('')];
    const builder = new TraceBuilder();

    const frame = (i: number, j: number, tone: 'active' | 'done') => ({
      table: table(dp, {
        label: 'dp（先頭 i 文字 / 先頭 j 文字の LCS 長）',
        rowLabels,
        colLabels,
        marks: [{ row: i, col: j, tone }],
        links: (() => {
          if (i === 0 || j === 0) return [];
          const diagonal = a[i - 1] === b[j - 1];
          const fromRow = diagonal || dp[i - 1][j] >= dp[i][j - 1] ? i - 1 : i;
          const fromCol = diagonal || dp[i - 1][j] >= dp[i][j - 1] ? j - 1 : j;
          return [link(i, j, fromRow, fromCol, tone === 'done' ? 'done' : 'compare')];
        })(),
      }),
      caption: `a の ${i} 文字目 ${i > 0 ? a[i - 1] : '∅'} と b の ${j} 文字目 ${j > 0 ? b[j - 1] : '∅'} を比較`,
    });

    builder.push(2, `a の長さは ${m}`, frame(0, 0, 'active'), { vars: vars(['m', m]) });
    builder.push(3, `b の長さは ${n}`, frame(0, 0, 'active'), { vars: vars(['n', n]) });
    builder.push(4, 'dp を 0 で初期化（0 行目・0 列目が基底）', frame(0, 0, 'active'), {
      vars: vars(['dp の大きさ', `${m + 1} × ${n + 1}`]),
    });

    for (let i = 1; i <= m; i++) {
      builder.push(5, `a の ${i} 文字目 ${a[i - 1]} を見る`, frame(i, 0, 'active'), {
        vars: vars(['i', i], ['a[i-1]', a[i - 1], 'active']),
      });
      for (let j = 1; j <= n; j++) {
        builder.push(6, `b の ${j} 文字目 ${b[j - 1]} と比べる`, frame(i, j, 'active'), {
          vars: vars(['j', j], ['b[j-1]', b[j - 1], 'active']),
        });
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
          builder.push(8, `一致したので dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}`, frame(i, j, 'done'), {
            vars: vars(['文字', a[i - 1], 'done'], ['dp[i][j]', dp[i][j]]),
            detail: 'この 1 文字を使うのが最善。左上の値に 1 を足す。',
          });
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
          builder.push(10, `一致しないので dp[${i}][${j}] = max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}`, frame(i, j, 'done'), {
            vars: vars(['上', dp[i - 1][j]], ['左', dp[i][j - 1]]),
            detail: 'どちらか 1 文字を捨てた 2 通りのうち、大きい方を採る。',
          });
        }
      }
    }

    builder.push(14, '右下の値が最長共通部分列の長さ', frame(m, n, 'done'), {
      vars: vars(['答え', dp[m][n], 'done']),
    });
    return builder.done(String(dp[m][n]));
  },
  cases: [
    { label: '1 文字', input: 'A | A', expect: '1' },
    { label: '共通なし', input: 'ABC | DEF', expect: '0' },
    { label: '短い共通列', input: 'ABC | AC', expect: '2' },
    { label: '基本', input: 'ABCBDAB | BDCABA', expect: '4' },
  ],
  related: ['knapsack', 'lis'],
};
