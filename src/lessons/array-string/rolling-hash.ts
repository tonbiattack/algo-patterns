import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function rollingHashSearch(text: string, pattern: string): number {
  const n = text.length;
  const m = pattern.length;
  if (m > n) return -1;
  const base = 131;
  const mod = 1000000007;
  let power = 1;
  for (let i = 0; i < m - 1; i++) power = (power * base) % mod;
  let hashP = 0;
  let hashT = 0;
  for (let i = 0; i < m; i++) {
    hashP = (hashP * base + pattern.charCodeAt(i)) % mod;
    hashT = (hashT * base + text.charCodeAt(i)) % mod;
  }
  for (let i = 0; i <= n - m; i++) {
    if (hashT === hashP && text.slice(i, i + m) === pattern) {
      return i;
    }
    if (i < n - m) {
      hashT =
        (hashT - ((text.charCodeAt(i) * power) % mod) + mod) % mod;
      hashT = (hashT * base + text.charCodeAt(i + m)) % mod;
    }
  }
  return -1;
}`;

const CODE_PY = `def rolling_hash_search(text, pattern):
    n = len(text)
    m = len(pattern)
    if m > n:
        return -1
    base = 131
    mod = 1000000007
    power = 1
    for _ in range(m - 1):
        power = (power * base) % mod
    hash_p = 0
    hash_t = 0
    for i in range(m):
        hash_p = (hash_p * base + ord(pattern[i])) % mod
        hash_t = (hash_t * base + ord(text[i])) % mod
    for i in range(n - m + 1):
        if hash_t == hash_p and text[i:i + m] == pattern:
            return i
        if i < n - m:
            hash_t = (hash_t - (ord(text[i]) * power) % mod + mod) % mod
            hash_t = (hash_t * base + ord(text[i + m])) % mod
    return -1`;

const CODE_GO = `func rollingHashSearch(text string, pattern string) int {
	n := len(text)
	m := len(pattern)
	if m > n {
		return -1
	}
	base := 131
	mod := 1000000007
	power := 1
	for i := 0; i < m-1; i++ {
		power = (power * base) % mod
	}
	hashP := 0
	hashT := 0
	for i := 0; i < m; i++ {
		hashP = (hashP*base + int(pattern[i])) % mod
		hashT = (hashT*base + int(text[i])) % mod
	}
	for i := 0; i <= n-m; i++ {
		if hashT == hashP && text[i:i+m] == pattern {
			return i
		}
		if i < n-m {
			hashT = (hashT - (int(text[i])*power)%mod + mod) % mod
			hashT = (hashT*base + int(text[i+m])) % mod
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
    throw new InputError('入力は「テキスト | パターン」の形式です（例: abracadabra | cad）。');
  }
  const text = parseText(parts[0], { name: 'テキスト', min: 1, max: 24, allowSpace: false });
  const pattern = parseText(parts[1], { name: 'パターン', min: 1, max: 16, allowSpace: false });
  if (pattern.length > text.length) {
    throw new InputError('パターンはテキスト以下の長さにしてください。');
  }
  return { text, pattern };
}

function chars(s: string): string[] {
  return s.split('');
}

function run(raw: string): Trace {
  const { text, pattern } = parse(raw);
  const t = new TraceBuilder();
  const n = text.length;
  const m = pattern.length;
  const base = 131;
  const mod = 1000000007;
  const tc = chars(text);
  const pc = chars(pattern);

  let power = 1;
  for (let i = 0; i < m - 1; i++) power = (power * base) % mod;

  let hashP = 0;
  let hashT = 0;
  t.push(7, `base=${base}, mod=${mod} を使う。先頭文字の重み power = base^(m-1) mod mod を作る。`, {
    arrays: [arr(tc, { label: 'text' }), arr(pc, { label: 'pattern' })],
    caption: '準備',
  }, { vars: vars(['n', n], ['m', m], ['power', power]) });

  for (let i = 0; i < m; i++) {
    hashP = (hashP * base + pattern.charCodeAt(i)) % mod;
    hashT = (hashT * base + text.charCodeAt(i)) % mod;
  }

  t.push(12, `パターンのハッシュと最初の窓（text[0..${m - 1}]）のハッシュを計算した。`, {
    arrays: [
      arr(tc, { label: 'text', ranges: [range(0, m - 1, 'window', 'active')], marks: Array.from({ length: m }, (_, i) => ({ index: i, tone: 'active' as const })) }),
      arr(pc, { label: 'pattern', marks: pc.map((_, i) => ({ index: i, tone: 'done' as const })) }),
    ],
    caption: '初期ハッシュ',
  }, { vars: vars(['hashP', hashP, 'compare'], ['hashT', hashT, 'compare']) });

  for (let i = 0; i <= n - m; i++) {
    const windowEnd = i + m - 1;
    t.push(15, `位置 ${i} の窓 [${i}, ${windowEnd}] を調べる。まずハッシュを比較する。`, {
      arrays: [
        arr(tc, { label: 'text', ranges: [range(i, windowEnd, 'window', 'active')], pointers: [ptr(i, 'i', 'active')] }),
        arr(pc, { label: 'pattern' }),
      ],
      caption: `窓 i=${i}`,
    }, { vars: vars(['i', i], ['hashT', hashT], ['hashP', hashP]) });

    if (hashT === hashP && text.slice(i, i + m) === pattern) {
      t.push(16, `ハッシュが一致し、文字列も一致。位置 ${i} で見つかった。`, {
        arrays: [
          arr(tc, { label: 'text', ranges: [range(i, windowEnd, '一致', 'done')], marks: Array.from({ length: m }, (_, k) => ({ index: i + k, tone: 'done' as const })) }),
          arr(pc, { label: 'pattern', marks: pc.map((_, k) => ({ index: k, tone: 'done' as const })) }),
        ],
        caption: '発見',
      }, { vars: vars(['答え', i, 'done']) });
      return t.done(String(i));
    }

    if (i < n - m) {
      const oldHash = hashT;
      hashT = (hashT - ((text.charCodeAt(i) * power) % mod) + mod) % mod;
      hashT = (hashT * base + text.charCodeAt(i + m)) % mod;
      t.push(21, `一致しないので窓を 1 つ右へ。先頭 '${text[i]}' を外し末尾 '${text[i + m]}' を入れてハッシュを更新。`, {
        arrays: [
          arr(tc, { label: 'text', ranges: [range(i + 1, i + m, 'next', 'compare')], pointers: [ptr(i, 'out', 'warn'), ptr(i + m, 'in', 'active')] }),
          arr(pc, { label: 'pattern' }),
        ],
        caption: 'ローリング更新',
      }, { vars: vars(['oldHash', oldHash], ['newHash', hashT, 'compare']) });
    }
  }

  t.push(25, '最後まで一致する窓は無かったので -1。', {
    arrays: [arr(tc, { label: 'text' }), arr(pc, { label: 'pattern' })],
    caption: '見つからない',
  }, { vars: vars(['答え', -1, 'done']) });
  return t.done('-1');
}

export const rollingHash: Lesson = {
  id: 'rolling-hash',
  plate: 46,
  title: 'ローリングハッシュ',
  pattern: 'Rolling Hash — 窓ハッシュの更新',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '文字列窓のハッシュを先頭除去と末尾追加で更新し、一致候補だけを本比較する。',
  tags: ['Rolling Hash', '文字列検索', 'ハッシュ'],
  problem:
    'テキスト text の中からパターン pattern が最初に現れる位置を探したい。各位置の窓を毎回文字比較すると重いので、窓のハッシュを使って候補を絞る。最初の一致位置（0 始まり）を返し、無ければ -1 を返せ。',
  inputSpec: '「テキスト | パターン」の形式。例: abracadabra | cad',
  outputSpec: '最初に一致する開始位置。無ければ -1。',
  constraints: ['1 ≤ pattern.length ≤ text.length ≤ 10^5（教材例は短い）', '文字列は ASCII を想定', 'ハッシュ一致時は文字列も確認する'],
  applicability: [
    '固定長の文字列窓を何度も比較したい。',
    'ハッシュ一致の候補だけを本比較に絞りたい。',
    '窓が 1 文字ずつずれるので、差分更新が効く。',
  ],
  counterexamples: [
    'パターンが 1 つで厳密な線形保証だけが必要なら KMP も有力。',
    'ハッシュ一致を本比較なしで採用すると、衝突で誤判定しうる。',
    '可変長の一致判定には、そのままでは使えない。',
  ],
  insight:
    '窓を 1 つずらすと、出る文字 1 つと入る文字 1 つだけが変わる。先頭文字の寄与を引き、残りを base 倍して末尾を足せば、ハッシュを O(1) で更新できる。',
  pitfalls: [
    'ハッシュが同じでも文字列が同じとは限らないので、最後に本比較する。',
    '減算後の mod は負になることがあるため、mod を足してからもう一度 mod を取る。',
    '先頭文字を引くときに power = base^(m-1) を使う。桁の重みを合わせないとずれる。',
  ],
  complexity: { time: '平均 O(n + m)', space: 'O(1)', note: 'ハッシュ更新は O(1)。衝突確認の本比較が入る場合がある。' },
  bruteForce: {
    name: '各窓を文字ごとに比較',
    time: 'O(nm)',
    space: 'O(1)',
    description: '開始位置ごとに m 文字を比べる。窓の重なりを再利用しない。',
  },
  defaultInput: 'abracadabra | cad',
  presets: [
    { label: '基本', input: 'abracadabra | cad' },
    { label: '先頭', input: 'algorithm | algo' },
    { label: '見つからない', input: 'aaaaab | aab' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'abracadabra | cad', expect: '4' },
    { label: '先頭', input: 'algorithm | algo', expect: '0' },
    { label: '見つからない', input: 'aaaaab | bba', expect: '-1' },
    { label: '末尾', input: 'mississippi | ippi', expect: '7' },
  ],
  related: ['kmp-search', 'z-algorithm'],
};