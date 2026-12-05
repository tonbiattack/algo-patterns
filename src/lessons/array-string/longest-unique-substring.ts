import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, range, TraceBuilder, vars } from '../../engine/kit';
import { parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): string {
  return parseText(raw, { min: 1, max: 12, name: '文字列' });
}

function run(raw: string): Trace {
  const text = parse(raw);
  const chars = text.split('');
  const t = new TraceBuilder();
  const last = new Map<string, number>();

  const entries = () => [...last.entries()].map(([key, value]) => [key, value] as [string, number]);
  const frame = (left: number, right: number | null, bestStart: number, bestLen: number) => ({
    arrays: [
      arr(chars, {
        label: 'chars',
        ranges:
          right === null
            ? [range(bestStart, bestStart + bestLen - 1, 'best', 'done')]
            : [range(left, right, 'window', 'active')],
        marks: right === null ? [] : [{ index: right, tone: 'active' as const }],
      }),
    ],
    maps: [mapOf(entries(), { label: 'last — 文字 → 最後の位置' })],
  });

  let left = 0;
  let bestStart = 0;
  let bestLen = 0;
  t.push(2, 'left = 0 から始める。Map には文字の最後の位置を記録する。', frame(left, null, 0, 0), {
    vars: vars(['left', left], ['bestLen', bestLen]),
  });

  for (let right = 0; right < chars.length; right++) {
    const ch = chars[right];
    t.push(
      7,
      'right = ' + String(right) + ' の文字 "' + ch + '" を見る。',
      frame(left, right, bestStart, bestLen),
      { vars: vars(['left', left], ['right', right], ['ch', ch]) },
    );

    if (last.has(ch) && (last.get(ch) as number) >= left) {
      const prev = last.get(ch) as number;
      t.push(
        9,
        '"' + ch + '" は位置 ' + String(prev) + ' にあり、今の窓の中にある。left を ' + String(prev + 1) + ' に進める。',
        frame(left, right, bestStart, bestLen),
        { vars: vars(['ch', ch], ['prev', prev, 'warn'], ['left', left]) },
      );
      left = prev + 1;
      t.push(10, 'left を ' + String(left) + ' に更新した。窓から重複が消えた。', frame(left, right, bestStart, bestLen), {
        vars: vars(['left', left, 'active'], ['right', right]),
      });
    }

    last.set(ch, right);
    t.push(
      13,
      '"' + ch + '" の最後の位置を ' + String(right) + ' に記録する。',
      frame(left, right, bestStart, bestLen),
      { vars: vars(['ch', ch], ['last[' + ch + ']', right, 'compare']) },
    );

    const len = right - left + 1;
    t.push(
      15,
      '今の窓の長さは ' + String(len) + '（' + String(left) + ' から ' + String(right) + '）。',
      frame(left, right, bestStart, bestLen),
      { vars: vars(['left', left], ['right', right], ['len', len, 'compare'], ['bestLen', bestLen]) },
    );

    if (len > bestLen) {
      bestLen = len;
      bestStart = left;
      t.push(
        17,
        '最長を更新した。bestLen = ' + String(bestLen) + '。',
        frame(left, right, bestStart, bestLen),
        { vars: vars(['bestLen', bestLen, 'done'], ['bestStart', bestStart, 'done']) },
      );
    }
  }

  t.push(21, '最長の重複なし部分文字列の長さは ' + String(bestLen) + '。', frame(bestStart, null, bestStart, bestLen), {
    vars: vars(['答え', bestLen, 'done']),
  });
  return t.done(String(bestLen));
}

export const longestUniqueSubstring: Lesson = {
  id: 'longest-unique-substring',
  plate: 6,
  title: '重複のない最長部分文字列',
  pattern: 'Sliding Window — 可変長',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '重複が出たら左端を進めて窓を縮め、文字の最後の位置を Map で管理する。',
  tags: ['Sliding Window', 'Map', '文字列'],
  problem:
    '入力した文字列の中で、同じ文字を 1 回も繰り返さない最長の連続部分を知りたい。\n\n英小文字からなる文字列 s が与えられたとき、同じ文字を含まない連続部分文字列の長さの最大値を返せ。',
  inputSpec: '英小文字の文字列を 1 行で与える（空白なし）。例: abcabcbb',
  outputSpec: '重複のない最長連続部分文字列の長さ（整数）。',
  constraints: ['1 ≤ s.length ≤ 12', 's は英小文字のみ', '空白は含まない'],
  applicability: [
    '連続した範囲の中で「重複なし」のような条件を満たす最長を求めたい。',
    '右端を伸ばし、条件を壊したら左端を縮められる。',
    '各文字の最後の位置をすぐ引けると便利。',
  ],
  counterexamples: [
    '連続でなくてよい（部分列）なら、この窓の考え方はそのまま使えない。',
    '条件が単調でなく、右に伸ばしても左を縮める判断が定まらない場合は別の方法が必要。',
  ],
  insight:
    '右端を 1 つ進めると窓は広がるが、同じ文字が 2 回入ると条件が壊れる。そのとき、重複した文字の前回位置より左はすべて使えないので、left を一気にその次へ進めてよい。Map に最後の位置を持つと、この巻き戻しを 1 回で決められる。',
  pitfalls: [
    'Map に残っている位置が今の窓より左にあることがある。その場合は left を戻してはいけない。',
    'left を 1 ずつ動かしても正しいが、最後の位置を使うと無駄が減る。',
    '長さの更新は left を調整した後に行う。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各文字は高々 1 回ずつ窓に入り、left も右へしか進まない。' },
  bruteForce: {
    name: '全ての部分文字列を確かめる',
    time: 'O(n^3)',
    space: 'O(n)',
    description: '始点と終点を全通り試し、その都度重複がないか調べる。小さい入力なら動くが無駄が多い。',
  },
  defaultInput: 'abcabcbb',
  presets: [
    { label: '基本', input: 'abcabcbb' },
    { label: '同じ文字が続く', input: 'bbbbb' },
    { label: '後半で伸びる', input: 'pwwkew' },
  ],
  code: {
    ts: `function lengthOfLongestSubstring(s: string): number {
  const last = new Map<string, number>();
  let left = 0;
  let bestLen = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];

    if (last.has(ch) && (last.get(ch) as number) >= left) {
      left = (last.get(ch) as number) + 1;
    }

    last.set(ch, right);

    const len = right - left + 1;
    if (len > bestLen) {
      bestLen = len;
    }
  }

  return bestLen;
}`,
    python: `def length_of_longest_substring(s):
    last = {}
    left = 0
    best_len = 0

    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1

        last[ch] = right

        length = right - left + 1
        if length > best_len:
            best_len = length

    return best_len`,
    go: `func lengthOfLongestSubstring(s string) int {
	last := make(map[byte]int)
	left := 0
	bestLen := 0

	for right := 0; right < len(s); right++ {
		ch := s[right]

		if prev, ok := last[ch]; ok && prev >= left {
			left = prev + 1
		}

		last[ch] = right

		length := right - left + 1
		if length > bestLen {
			bestLen = length
		}
	}

	return bestLen
}`,
  },
  run,
  cases: [
    { label: '基本', input: 'abcabcbb', expect: '3' },
    { label: '同じ文字が続く', input: 'bbbbb', expect: '1' },
    { label: '後半で伸びる', input: 'pwwkew', expect: '3' },
    { label: '全て異なる', input: 'abcd', expect: '4' },
  ],
  related: ['max-sum-fixed-window', 'palindrome-check'],
};
