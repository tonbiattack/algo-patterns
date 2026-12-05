import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): string {
  return parseText(raw, { min: 1, max: 12, name: '文字列' });
}

function run(raw: string): Trace {
  const text = parse(raw);
  const chars = text.split('');
  const t = new TraceBuilder();
  let left = 0;
  let right = chars.length - 1;

  const frame = (l: number | null, r: number | null, marks: { index: number; tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[] = []) => ({
    arrays: [
      arr(chars, {
        label: 'chars',
        pointers: [
          ...(l === null ? [] : [ptr(l, 'left', 'active')]),
          ...(r === null ? [] : [ptr(r, 'right', 'active')]),
        ],
        marks,
      }),
    ],
  });

  t.push(2, 'left を先頭、right を末尾に置く。両端から同じ文字か確かめる。', frame(left, right), {
    vars: vars(['left', left], ['right', right]),
  });

  while (left < right) {
    t.push(
      6,
      'chars[' + String(left) + '] = "' + chars[left] + '" と chars[' + String(right) + '] = "' + chars[right] + '" を比べる。',
      frame(left, right, [
        { index: left, tone: 'compare' },
        { index: right, tone: 'compare' },
      ]),
      { vars: vars(['left', left], ['right', right], ['左', chars[left]], ['右', chars[right]]) },
    );

    if (chars[left] !== chars[right]) {
      t.push(
        7,
        '"' + chars[left] + '" と "' + chars[right] + '" が違うので、回文ではない。',
        frame(left, right, [
          { index: left, tone: 'warn' },
          { index: right, tone: 'warn' },
        ]),
        { vars: vars(['left', left], ['right', right], ['答え', 'false', 'warn']) },
      );
      return t.done('false');
    }

    t.push(
      9,
      '同じ文字だったので、内側へ 1 つ進める。',
      frame(left, right, [
        { index: left, tone: 'done' },
        { index: right, tone: 'done' },
      ]),
      { vars: vars(['left', left], ['right', right]) },
    );

    left += 1;
    right -= 1;
    t.push(10, 'left = ' + String(left) + '、right = ' + String(right) + ' になった。', frame(left, right), {
      vars: vars(['left', left], ['right', right]),
    });
  }

  t.push(13, '中央まで食い違いが無かった。回文である。', frame(null, null, chars.map((_, index) => ({ index, tone: 'done' as const }))), {
    vars: vars(['答え', 'true', 'done']),
  });
  return t.done('true');
}

export const palindromeCheck: Lesson = {
  id: 'palindrome-check',
  plate: 4,
  title: '回文かどうかを両端から確かめる',
  pattern: 'Two Pointers — 両端比較',
  category: 'array-string',
  difficulty: 'basic',
  summary: '文字列の両端から中央へ向かって比べ、1 箇所でも違えばその時点で false にする。',
  tags: ['Two Pointers', '文字列', '回文'],
  problem:
    '暗号メモが前から読んでも後ろから読んでも同じか確かめたい。\n\n英小文字からなる文字列 s が与えられたとき、s が回文なら true、そうでなければ false を返せ。',
  inputSpec: '英小文字の文字列を 1 行で与える（空白なし）。例: level',
  outputSpec: '回文なら "true"、そうでなければ "false"。',
  constraints: ['1 ≤ s.length ≤ 12', 's は英小文字のみ', '空白は含まない'],
  applicability: [
    '前後対称かどうかを確かめたい。',
    '文字列を反転して新しい文字列を作らずに判定したい。',
    '違いが見つかった時点で打ち切れる。',
  ],
  counterexamples: [
    '大文字小文字や記号を無視する回文判定では、前処理（正規化）が別に必要になる。',
    '最長回文部分列のように「削除も許す」問題は、この単純な両端比較では解けない。',
  ],
  insight:
    '回文は左右対称なので、左から i 番目と右から i 番目は必ず同じ文字になる。外側から順に確認していき、全部一致すれば中央まで対称だと分かる。逆に 1 組でも不一致なら、全体は回文ではない。',
  pitfalls: [
    'left と right を動かし忘れると無限ループになる。',
    '中央の 1 文字（奇数長）は比較相手が自分自身なので、確認しなくてよい。',
    '新しい反転文字列を作る方法でも解けるが、ここでは余分なメモリを使わない両端比較を学ぶ。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '両端から中央へ 1 回ずつ進むだけで、追加の配列を作らない。' },
  bruteForce: {
    name: '文字列を反転して比較する',
    time: 'O(n)',
    space: 'O(n)',
    description: '反転した文字列を作って丸ごと比較する。分かりやすいが、元と同じ長さの文字列をもう 1 つ持つ。',
  },
  defaultInput: 'level',
  presets: [
    { label: '回文', input: 'level' },
    { label: '回文ではない', input: 'apple' },
    { label: '偶数長', input: 'abccba' },
  ],
  code: {
    ts: `function isPalindrome(s: string): boolean {
  let left = 0;
  let right = s.length - 1;

  while (left < right) {
    if (s[left] !== s[right]) {
      return false;
    }
    left += 1;
    right -= 1;
  }

  return true;
}`,
    python: `def is_palindrome(s):
    left = 0
    right = len(s) - 1

    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1

    return True`,
    go: `func isPalindrome(s string) bool {
	left := 0
	right := len(s) - 1

	for left < right {
		if s[left] != s[right] {
			return false
		}
		left++
		right--
	}

	return true
}`,
  },
  run,
  cases: [
    { label: '回文', input: 'level', expect: 'true' },
    { label: '回文ではない', input: 'apple', expect: 'false' },
    { label: '偶数長の回文', input: 'abccba', expect: 'true' },
    { label: '1 文字', input: 'a', expect: 'true' },
  ],
  related: ['two-sum-sorted', 'longest-unique-substring'],
};
