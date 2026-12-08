import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function numDecodings(s: string): number {
  if (s.length === 0 || s[0] === '0') return 0;
  const dp = new Array(s.length + 1).fill(0);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i <= s.length; i++) {
    const one = Number(s[i - 1]);
    if (one >= 1 && one <= 9) dp[i] += dp[i - 1];
    const two = Number(s.slice(i - 2, i));
    if (two >= 10 && two <= 26) dp[i] += dp[i - 2];
  }
  return dp[s.length];
}`;

const CODE_PYTHON = `def num_decodings(s: str) -> int:
    if len(s) == 0 or s[0] == "0":
        return 0
    dp = [0] * (len(s) + 1)
    dp[0] = 1
    dp[1] = 1
    for i in range(2, len(s) + 1):
        one = int(s[i - 1])
        if 1 <= one <= 9:
            dp[i] += dp[i - 1]
        two = int(s[i - 2:i])
        if 10 <= two <= 26:
            dp[i] += dp[i - 2]
    return dp[len(s)]`;

const CODE_GO = `func numDecodings(s string) int {
	if len(s) == 0 || s[0] == '0' {
		return 0
	}
	dp := make([]int, len(s)+1)
	dp[0] = 1
	dp[1] = 1
	for i := 2; i <= len(s); i++ {
		one := int(s[i-1] - '0')
		if one >= 1 && one <= 9 {
			dp[i] += dp[i-1]
		}
		two, _ := strconv.Atoi(s[i-2 : i])
		if two >= 10 && two <= 26 {
			dp[i] += dp[i-2]
		}
	}
	return dp[len(s)]
}`;

function parse(raw: string): string {
  const s = parseText(raw, { name: '数字列', min: 1, max: 12 });
  if (!/^[0-9]+$/.test(s)) {
    throw new InputError('数字列は 0〜9 の数字だけで入力してください（例: 226）。');
  }
  return s;
}

function run(raw: string): Trace {
  const s = parse(raw);
  const builder = new TraceBuilder();
  const n = s.length;

  const frame = (i: number, caption: string, dp: number[]) => ({
    arrays: [
      arr(dp, {
        label: 'dp（先頭 i 文字のデコード方法数）',
        pointers: i >= 0 ? [ptr(i, 'i')] : [],
        marks: dp.map((_, k) => ({
          index: k,
          tone: (k < i ? 'done' : k === i ? 'active' : 'muted') as 'done' | 'active' | 'muted',
        })),
        subLabels: Array.from({ length: n + 1 }, (_, k) => (k === 0 ? '∅' : s[k - 1])),
        indexBase: 0 as const,
      }),
      arr(s.split(''), { label: '文字列 s', size: 'sm' as const }),
    ],
    caption,
  });

  if (s[0] === '0') {
    const dp = new Array(n + 1).fill(0);
    builder.push(2, '先頭が 0 なので、どの文字にも対応できずデコード不能。', frame(-1, '不可能', dp), {
      vars: vars(['s', s], ['答え', 0, 'warn']),
    });
    return builder.done('0');
  }

  const dp = new Array(n + 1).fill(0);
  builder.push(3, 'dp 配列を用意する。dp[i] は先頭 i 文字のデコード方法数。', frame(-1, '初期化', dp), {
    vars: vars(['n', n]),
  });
  dp[0] = 1;
  builder.push(4, '空文字は 1 通り（何もしない）と数えるので dp[0] = 1。', frame(0, '基底', dp), {
    vars: vars(['dp[0]', 1, 'done']),
  });
  dp[1] = 1;
  builder.push(5, `先頭 1 文字 "${s[0]}" は有効なので dp[1] = 1。`, frame(1, '基底', dp), {
    vars: vars(['dp[1]', 1, 'done']),
  });

  for (let i = 2; i <= n; i++) {
    const one = Number(s[i - 1]);
    const two = Number(s.slice(i - 2, i));
    builder.push(6, `i=${i}（文字 "${s[i - 1]}"）を調べる。1桁と2桁の両方を確認する。`, frame(i, `i=${i}`, dp), {
      vars: vars(['i', i], ['1桁', String(one)], ['2桁', String(two).padStart(2, '0')]),
    });

    if (one >= 1 && one <= 9) {
      dp[i] += dp[i - 1];
      builder.push(8, `1桁 "${s[i - 1]}" は 1〜9 なので有効。dp[${i}] += dp[${i - 1}] = ${dp[i]}。`, frame(i, '1桁が有効', dp), {
        vars: vars(['one', one, 'done'], [`dp[${i}]`, dp[i]]),
      });
    } else {
      builder.push(8, `1桁 "${s[i - 1]}" は 0 なので単独ではデコードできない。`, frame(i, '1桁は無効', dp), {
        vars: vars(['one', one, 'warn'], [`dp[${i}]`, dp[i]]),
      });
    }

    if (two >= 10 && two <= 26) {
      dp[i] += dp[i - 2];
      builder.push(10, `2桁 "${s.slice(i - 2, i)}" は 10〜26 なので有効。dp[${i}] += dp[${i - 2}] = ${dp[i]}。`, frame(i, '2桁が有効', dp), {
        vars: vars(['two', two, 'done'], [`dp[${i}]`, dp[i], 'done']),
      });
    } else {
      builder.push(10, `2桁 "${s.slice(i - 2, i)}" は 10〜26 の範囲外なので使えない。`, frame(i, '2桁は無効', dp), {
        vars: vars(['two', two, 'warn'], [`dp[${i}]`, dp[i]]),
      });
    }
  }

  builder.push(12, `全文字を処理した。答えは dp[${n}] = ${dp[n]}。`, frame(n, '完了', dp), {
    vars: vars(['答え', dp[n], dp[n] > 0 ? 'done' : 'warn']),
  });

  return builder.done(String(dp[n]));
}

export const decodeWays: Lesson = {
  id: 'decode-ways',
  plate: 163,
  title: 'Decode Ways',
  pattern: 'DP（1 次元）— 1桁/2桁の遷移',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '数字列を 1〜26（A〜Z）に分割する方法の数を、1桁・2桁の取り方で DP で数える。',
  tags: ['動的計画法', '文字列', 'DP'],
  problem:
    "数字だけからなる文字列 s が与えられる。'A' を 1、'B' を 2、…、'Z' を 26 に対応させるとき、s を元の文字列にデコードする方法は何通りあるか求めよ。\n\n例: \"226\" は \"BZ\"(2,26)、\"VF\"(22,6)、\"BBF\"(2,2,6) の 3 通り。",
  inputSpec: '数字だけの文字列（例: 226）。引用符はあってもなくてもよい。',
  outputSpec: 'デコード方法の数を整数で返す。デコード不能なら 0。',
  constraints: ['1 <= s.length <= 12（可視化のため）', 's は数字のみ（0〜9）'],
  applicability: [
    '直前の 1〜2 文字だけで次の状態が決まる分割数え上げ。',
    '「0」を単独では使えないなど、局所的な有効性判定がある。',
    '前の結果を足し合わせる線形 DP に落ちる。',
  ],
  counterexamples: [
    '対応表が 1〜26 以外で桁数条件が変わるなら遷移条件も変わる。',
    '実際の復元文字列を列挙したいなら、個数ではなく経路を保持する必要がある。',
  ],
  insight:
    'dp[i] を「先頭 i 文字のデコード方法数」とする。最後の 1 文字が 1〜9 なら dp[i-1] 通りを引き継げる。最後の 2 文字が 10〜26 なら dp[i-2] 通りも足せる。"0" は単独で無効だが "10" や "20" の後ろ桁としては有効。',
  pitfalls: [
    '"0" を 1 桁として数えてしまう（単独デコード不可）。',
    '"06" のような先頭 0 の 2 桁を有効にしてしまう（10〜26 の範囲で弾く）。',
    'dp[0]=1 の初期化を忘れると 2 桁だけで成立するケースが数えられない。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: 'n は文字列長。直前 2 つだけ持てば O(1) 空間にもできる。' },
  bruteForce: {
    name: '再帰で全分割を試す',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '各位置で 1 桁か 2 桁に切るかを分岐して数える。同じ接尾辞を何度も再計算する。',
  },
  defaultInput: '226',
  presets: [
    { label: '基本', input: '226' },
    { label: '0 を含む', input: '106' },
    { label: '不可能', input: '06' },
    { label: '1 通り', input: '27' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '226', expect: '3' },
    { label: '1 文字', input: '12', expect: '2' },
    { label: '0 を含む', input: '106', expect: '1' },
    { label: '不可能', input: '06', expect: '0' },
  ],
  related: ['climb-stairs', 'word-break'],
};
