import type { Lesson } from '../../engine/lesson';
import { arr, ptr, vars, TraceBuilder } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface AnagramInput {
  s: string;
  t: string;
}

function parse(raw: string): AnagramInput {
  const [sPart, tPart] = raw.split('|');
  if (tPart === undefined) {
    throw new InputError('入力は「s | t」の形式です（例: anagram | nagaram）。');
  }
  return {
    s: parseText(sPart, { min: 0, max: 20, name: 's', allowSpace: false }),
    t: parseText(tPart, { min: 0, max: 20, name: 't', allowSpace: false }),
  };
}

function run(raw: string): Trace {
  const { s, t } = parse(raw);
  const b = new TraceBuilder();
  const count = new Map<string, number>();
  const sArr = s.split('');
  const tArr = t.split('');

  b.push(1, `s="${s}", t="${t}"。文字の出現回数が一致するか確かめる。`, {
    arrays: [arr(sArr, { label: 's' }), arr(tArr, { label: 't' })],
  }, { vars: vars(['|s|', s.length], ['|t|', t.length]) });

  if (s.length !== t.length) {
    b.push(3, '長さが違うのでアナグラムにはなれない。false。', {
      arrays: [arr(sArr, { label: 's' }), arr(tArr, { label: 't' })],
    }, { vars: vars(['答え', 'false', 'done']) });
    return b.done('false');
  }

  b.push(5, '長さは同じ。s の各文字を数える Map を作る。', {
    arrays: [arr(sArr, { label: 's' }), arr(tArr, { label: 't' })],
  }, { vars: vars(['count.size', 0]) });

  for (let i = 0; i < sArr.length; i++) {
    const ch = sArr[i];
    count.set(ch, (count.get(ch) ?? 0) + 1);
    b.push(8, `s[${i}]='${ch}' をカウントする。`, {
      arrays: [arr(sArr, { label: 's', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'active' }] })],
    }, { vars: vars(['ch', ch], ['count[ch]', count.get(ch) ?? 0, 'compare']) });
  }

  for (let i = 0; i < tArr.length; i++) {
    const ch = tArr[i];
    const cur = count.get(ch) ?? 0;
    b.push(12, `t[${i}]='${ch}'。残りカウントは ${cur}。`, {
      arrays: [arr(tArr, { label: 't', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'active' }] })],
    }, { vars: vars(['ch', ch], ['cur', cur]) });

    if (cur === 0) {
      b.push(14, `'${ch}' の残りが 0。t に余分な文字があるので false。`, {
        arrays: [arr(tArr, { label: 't', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'warn' }] })],
      }, { vars: vars(['ch', ch, 'warn'], ['答え', 'false', 'done']) });
      return b.done('false');
    }

    count.set(ch, cur - 1);
    b.push(16, `'${ch}' のカウントを 1 減らす。`, {
      arrays: [arr(tArr, { label: 't', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'muted' }] })],
    }, { vars: vars(['ch', ch], ['count[ch]', count.get(ch) ?? 0, 'compare']) });
  }

  b.push(19, 'すべての文字が打ち消せた。アナグラムなので true。', {
    arrays: [arr(sArr, { label: 's' }), arr(tArr, { label: 't' })],
  }, { vars: vars(['答え', 'true', 'done']) });
  return b.done('true');
}

export const validAnagram: Lesson = {
  id: 'valid-anagram',
  plate: 102,
  title: 'Valid Anagram',
  pattern: '文字カウント',
  category: 'array-string',
  difficulty: 'basic',
  summary: '文字ごとの出現回数を数え上げ、2 つの文字列が同じ構成かを判定する。',
  tags: ['hash-map', 'string', 'counting'],
  problem:
    '文字列 s と t が与えられる。t が s のアナグラム（文字の並べ替え）なら true を、そうでなければ false を返せ。',
  inputSpec: '「s | t」の形式で 2 つの文字列を渡す。例: anagram | nagaram',
  outputSpec: 'アナグラムなら true、そうでなければ false。',
  constraints: [
    '1 <= s.length, t.length <= 5 * 10^4（可視化入力は 20 文字まで）',
    's と t は英小文字からなる（一般化も可能）',
  ],
  applicability: [
    '要素の並び順ではなく、構成（個数）が同じかを比べたいとき。',
    '文字種ごとの出現回数を比較したいとき。',
  ],
  counterexamples: [
    'Unicode の正規化や大文字小文字を同一視する必要がある場合は前処理が必要。',
    '部分文字列のアナグラムを探す問題では固定長ウィンドウのカウントが必要。',
  ],
  insight:
    'アナグラムとは各文字の出現回数が完全に一致すること。s でカウントを増やし t で減らせば、途中で不足が出るか最後に全てゼロかで判定できる。',
  pitfalls: [
    '長さが違う時点で即 false にできる。これを忘れると余計な処理が増える。',
    'Map ではなく配列を使う場合、文字種の範囲を取り違えないようにする。',
  ],
  complexity: {
    time: 'O(n)',
    space: 'O(1)',
    note: '文字種がアルファベット固定なら Map のサイズは定数。一般の文字集合なら O(k)。',
  },
  defaultInput: 'anagram | nagaram',
  presets: [
    { label: '一致', input: 'anagram | nagaram' },
    { label: '不一致', input: 'rat | car' },
    { label: '長さ違い', input: 'ab | abb' },
  ],
  code: {
    ts: `function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) {
    return false;
  }
  const count = new Map<string, number>();

  for (const ch of s) {
    count.set(ch, (count.get(ch) ?? 0) + 1);
  }

  for (const ch of t) {
    const cur = count.get(ch) ?? 0;
    if (cur === 0) {
      return false;
    }
    count.set(ch, cur - 1);
  }

  return true;
}`,
    python: `def is_anagram(s, t):
    if len(s) != len(t):
        return False
    count = {}

    for ch in s:
        count[ch] = count.get(ch, 0) + 1

    for ch in t:
        cur = count.get(ch, 0)
        if cur == 0:
            return False
        count[ch] = cur - 1

    return True`,
    go: `func isAnagram(s string, t string) bool {
	if len(s) != len(t) {
		return false
	}
	count := make(map[rune]int)

	for _, ch := range s {
		count[ch]++
	}

	for _, ch := range t {
		cur := count[ch]
		if cur == 0 {
			return false
		}
		count[ch] = cur - 1
	}

	return true
}`,
  },
  run,
  cases: [
    { label: '一致', input: 'anagram | nagaram', expect: 'true' },
    { label: '不一致', input: 'rat | car', expect: 'false' },
    { label: '長さ違い', input: 'ab | abb', expect: 'false' },
  ],
};
