import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function kmpSearch(text: string, pattern: string): number {
  const lps: number[] = new Array(pattern.length).fill(0);
  let len = 0;
  for (let i = 1; i < pattern.length; i++) {
    while (len > 0 && pattern[i] !== pattern[len]) {
      len = lps[len - 1];
    }
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len;
    }
  }
  let j = 0;
  for (let i = 0; i < text.length; i++) {
    while (j > 0 && text[i] !== pattern[j]) {
      j = lps[j - 1];
    }
    if (text[i] === pattern[j]) j++;
    if (j === pattern.length) return i - j + 1;
  }
  return -1;
}`;

const CODE_PY = `def kmp_search(text, pattern):
    lps = [0] * len(pattern)
    length = 0
    for i in range(1, len(pattern)):
        while length > 0 and pattern[i] != pattern[length]:
            length = lps[length - 1]
        if pattern[i] == pattern[length]:
            length += 1
            lps[i] = length
    j = 0
    for i in range(len(text)):
        while j > 0 and text[i] != pattern[j]:
            j = lps[j - 1]
        if text[i] == pattern[j]:
            j += 1
        if j == len(pattern):
            return i - j + 1
    return -1`;

const CODE_GO = `func kmpSearch(text string, pattern string) int {
	lps := make([]int, len(pattern))
	length := 0
	for i := 1; i < len(pattern); i++ {
		for length > 0 && pattern[i] != pattern[length] {
			length = lps[length-1]
		}
		if pattern[i] == pattern[length] {
			length++
			lps[i] = length
		}
	}
	j := 0
	for i := 0; i < len(text); i++ {
		for j > 0 && text[i] != pattern[j] {
			j = lps[j-1]
		}
		if text[i] == pattern[j] {
			j++
		}
		if j == len(pattern) {
			return i - j + 1
		}
	}
	return -1
}`;

interface Input {
  text: string;
  pattern: string;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「テキスト | パターン」の形式です（例: ababcabcabababd | abababd）。');
  }
  const text = parseText(parts[0], { name: 'テキスト', min: 1, max: 24, allowSpace: false });
  const pattern = parseText(parts[1], { name: 'パターン', min: 1, max: 16, allowSpace: false });
  return { text, pattern };
}

function chars(s: string): string[] {
  return s.split('');
}

function run(raw: string): Trace {
  const { text, pattern } = parse(raw);
  const t = new TraceBuilder();
  const textChars = chars(text);
  const patChars = chars(pattern);
  const lps: number[] = new Array(pattern.length).fill(0);

  t.push(2, `パターン "${pattern}" の LPS 配列（一致する接頭辞=接尾辞の長さ）を作る。`, {
    arrays: [arr(patChars, { label: 'pattern' }), arr(lps, { label: 'lps' })],
    caption: 'LPS 構築の開始',
  }, { vars: vars(['m', pattern.length]) });

  let len = 0;
  for (let i = 1; i < pattern.length; i++) {
    t.push(4, `i=${i}（'${pattern[i]}'）と len=${len}（'${pattern[len] ?? ''}'）を比べる。`, {
      arrays: [
        arr(patChars, { label: 'pattern', pointers: [ptr(i, 'i', 'active'), ptr(len, 'len', 'compare')], marks: [{ index: i, tone: 'active' as const }, { index: len, tone: 'compare' as const }] }),
        arr(lps, { label: 'lps' }),
      ],
      caption: 'LPS を埋める',
    }, { vars: vars(['i', i], ['len', len]) });

    while (len > 0 && pattern[i] !== pattern[len]) {
      len = lps[len - 1];
      t.push(5, `不一致なので len を lps[len-1] へ戻して再比較する。len=${len}。`, {
        arrays: [arr(patChars, { label: 'pattern', pointers: [ptr(i, 'i', 'active'), ...(len < pattern.length ? [ptr(len, 'len', 'compare')] : [])] }), arr(lps, { label: 'lps' })],
        caption: '不一致で戻る',
      }, { vars: vars(['len', len, 'warn']) });
    }
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len;
      t.push(9, `一致したので len を伸ばし、lps[${i}] = ${len}。`, {
        arrays: [arr(patChars, { label: 'pattern', pointers: [ptr(i, 'i', 'done')] }), arr(lps, { label: 'lps', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'done' as const }] })],
        caption: '一致を記録',
      }, { vars: vars(['lps[i]', len, 'done']) });
    } else {
      t.push(9, `一致しないまま len=0 なので lps[${i}] = 0。`, {
        arrays: [arr(patChars, { label: 'pattern', pointers: [ptr(i, 'i', 'muted')] }), arr(lps, { label: 'lps', pointers: [ptr(i, 'i', 'muted')] })],
        caption: '一致なし',
      }, { vars: vars(['lps[i]', 0]) });
    }
  }

  t.push(12, `LPS 完成: [${lps.join(', ')}]。次にテキストを左から走査する。`, {
    arrays: [arr(patChars, { label: 'pattern' }), arr(lps, { label: 'lps', marks: lps.map((_, i) => ({ index: i, tone: 'done' as const })) })],
    caption: '探索開始',
  }, { vars: vars(['lps', `[${lps.join(', ')}]`]) });

  let j = 0;
  for (let i = 0; i < text.length; i++) {
    t.push(14, `text[${i}]='${text[i]}' と pattern[${j}]='${pattern[j] ?? ''}' を比べる。`, {
      arrays: [
        arr(textChars, { label: 'text', pointers: [ptr(i, 'i', 'active')], ranges: j > 0 ? [range(i - j, i - 1, '一致中', 'done')] : [] }),
        arr(patChars, { label: 'pattern', pointers: j < pattern.length ? [ptr(j, 'j', 'compare')] : [] }),
      ],
      caption: '文字を比較',
    }, { vars: vars(['i', i], ['j', j]) });

    while (j > 0 && text[i] !== pattern[j]) {
      j = lps[j - 1];
      t.push(15, `不一致。LPS を使って j を ${j} に戻す（テキストの i は戻さない）。`, {
        arrays: [
          arr(textChars, { label: 'text', pointers: [ptr(i, 'i', 'active')] }),
          arr(patChars, { label: 'pattern', pointers: [ptr(j, 'j', 'warn')] }),
        ],
        caption: 'パターンだけ戻す',
      }, { vars: vars(['j', j, 'warn']) });
    }
    if (text[i] === pattern[j]) {
      j++;
      t.push(18, `一致したので j=${j} に進む。`, {
        arrays: [
          arr(textChars, { label: 'text', pointers: [ptr(i, 'i', 'done')], ranges: [range(i - j + 1, i, '一致', 'done')] }),
          arr(patChars, { label: 'pattern', pointers: j < pattern.length ? [ptr(j, 'j', 'active')] : [] }),
        ],
        caption: '一致を伸ばす',
      }, { vars: vars(['j', j, 'active']) });
    }
    if (j === pattern.length) {
      const pos = i - j + 1;
      t.push(19, `j がパターン長に到達。位置 ${pos} で見つかった。`, {
        arrays: [
          arr(textChars, { label: 'text', ranges: [range(pos, i, '一致', 'done')], marks: Array.from({ length: pattern.length }, (_, k) => ({ index: pos + k, tone: 'done' as const })) }),
          arr(patChars, { label: 'pattern', marks: patChars.map((_, k) => ({ index: k, tone: 'done' as const })) }),
        ],
        caption: '発見',
      }, { vars: vars(['答え', pos, 'done']) });
      return t.done(String(pos));
    }
  }

  t.push(21, '最後まで見ても一致しなかったので -1。', {
    arrays: [arr(textChars, { label: 'text' }), arr(patChars, { label: 'pattern' })],
    caption: '見つからない',
  }, { vars: vars(['答え', -1, 'done']) });
  return t.done('-1');
}

export const kmpSearch: Lesson = {
  id: 'kmp-search',
  plate: 44,
  title: 'KMP 法',
  pattern: 'KMP — 部分一致テーブルで巻き戻す',
  category: 'array-string',
  difficulty: 'advanced',
  summary: '不一致時にパターン側だけを LPS 分戻し、テキストの読み戻しをなくす文字列探索。',
  tags: ['KMP', '文字列検索', 'LPS'],
  problem:
    '長いログ文字列の中から、あるキーワードが最初に現れる位置を知りたい。テキスト text とパターン pattern が与えられる。pattern が最初に一致する開始位置（0 始まり）を返し、無ければ -1 を返せ。',
  inputSpec: '「テキスト | パターン」の形式。例: ababcabcabababd | abababd',
  outputSpec: '最初に一致する開始位置。無ければ -1。',
  constraints: ['1 ≤ pattern.length ≤ text.length ≤ 10^5（教材例は短い）', '文字列は英小文字を想定', '返すのは最初の一致位置'],
  applicability: [
    '同じパターンで不一致が何度も起き、比較のやり直しが多い。',
    'テキストを巻き戻さずに線形時間で探索したい。',
    'パターンの接頭辞と接尾辞の一致が使える。',
  ],
  counterexamples: [
    'パターンが 1 回だけで短く、素朴な探索でも十分速いなら実装コストの方が大きい。',
    '複数パターンを同時に探すなら Aho-Corasick などが向く。',
    'あいまい一致（誤字許容）が必要なら別の手法が必要。',
  ],
  insight:
    '不一致したとき、すでに一致した部分の「接頭辞=接尾辞」長（LPS）が分かれば、パターンをその分だけずらせる。テキストの i は戻らず、j だけ戻すのが KMP の要点。',
  pitfalls: [
    'LPS は「その位置を含む接頭辞」での最長一致長。作り方を 1 つずらすと全体が崩れる。',
    '不一致時はテキストを戻さない。戻すと素朴探索と同じになる。',
    'while で j を戻す。1 回戻しただけで再び不一致になることがある。',
  ],
  complexity: { time: 'O(n + m)', space: 'O(m)', note: 'n はテキスト長、m はパターン長。LPS 構築と探索がそれぞれ線形。' },
  bruteForce: {
    name: 'ずらしながら全比較',
    time: 'O(nm)',
    space: 'O(1)',
    description: '各開始位置でパターンを先頭から比べる。不一致のたびに大きく巻き戻る。',
  },
  defaultInput: 'ababcabcabababd | abababd',
  presets: [
    { label: '基本', input: 'ababcabcabababd | abababd' },
    { label: '先頭で一致', input: 'hello | he' },
    { label: '見つからない', input: 'aaaaa | bba' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'ababcabcabababd | abababd', expect: '8' },
    { label: '先頭で一致', input: 'hello | he', expect: '0' },
    { label: '見つからない', input: 'aaaaa | bba', expect: '-1' },
    { label: '末尾で一致', input: 'abcxabcdabxabcdabcdabcy | abcdabcy', expect: '15' },
  ],
  related: ['z-algorithm', 'rolling-hash'],
};