import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Input {
  s: string;
  t: string;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「s | t」の形式です（例: ADOBECODEBANC | ABC）。');
  }
  const s = parseText(parts[0], { min: 1, max: 20, name: 's', allowSpace: false });
  const t = parseText(parts[1], { min: 1, max: 20, name: 't', allowSpace: false });
  return { s, t };
}

function run(raw: string): Trace {
  const { s, t } = parse(raw);
  const sChars = s.split('');
  const tChars = t.split('');
  const tr = new TraceBuilder();
  const need = new Map<string, number>();
  for (const ch of tChars) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map<string, number>();
  let have = 0;
  const needKinds = need.size;
  let left = 0;
  let bestLen = Infinity;
  let bestL = 0;
  let bestR = -1;

  const frame = (l: number, r: number | null, marks: { index: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[]) => ({
    arrays: [
      arr(sChars, {
        label: 's',
        pointers:
          r === null
            ? [ptr(l, 'l')]
            : [ptr(l, 'l', 'compare'), ptr(r, 'r')],
        ranges: r === null ? [] : [range(l, r, 'window', 'active')],
        marks,
      }),
    ],
  });

  tr.push(
    4,
    `need は t の文字必要数（種類数=${needKinds}）。have=0、left=0 から右端を伸ばす。`,
    frame(0, null, []),
    { vars: vars(['needKinds', needKinds], ['have', 0], ['left', 0]) },
  );

  for (let right = 0; right < sChars.length; right++) {
    const ch = sChars[right];
    window.set(ch, (window.get(ch) ?? 0) + 1);
    if (need.has(ch) && window.get(ch) === need.get(ch)) {
      have += 1;
    }
    tr.push(
      8,
      `right=${right} ('${ch}') を追加。have=${have}/${needKinds}。`,
      frame(left, right, [{ index: right, tone: 'active' }]),
      { vars: vars(['right', right], ['char', ch], ['have', have], ['needKinds', needKinds]) },
    );

    while (have === needKinds) {
      const len = right - left + 1;
      if (len < bestLen) {
        bestLen = len;
        bestL = left;
        bestR = right;
        tr.push(
          13,
          `条件を満たした。窓 [${left}, ${right}] 長さ=${len} で best を更新。`,
          frame(left, right, [
            { index: left, tone: 'done' },
            { index: right, tone: 'done' },
          ]),
          { vars: vars(['left', left], ['right', right], ['len', len, 'done'], ['best', s.slice(bestL, bestR + 1)]) },
        );
      } else {
        tr.push(
          15,
          `条件を満たすが長さ=${len} は best=${bestLen} より良くない。縮めて試す。`,
          frame(left, right, [{ index: left, tone: 'compare' }]),
          { vars: vars(['left', left], ['right', right], ['len', len], ['bestLen', bestLen]) },
        );
      }

      const leftCh = sChars[left];
      window.set(leftCh, (window.get(leftCh) ?? 0) - 1);
      if (need.has(leftCh) && (window.get(leftCh) ?? 0) < (need.get(leftCh) ?? 0)) {
        have -= 1;
      }
      tr.push(
        20,
        `left=${left} ('${leftCh}') を外す。have=${have}/${needKinds}。`,
        frame(left, right, [{ index: left, tone: 'warn' }]),
        { vars: vars(['left', left], ['leftCh', leftCh], ['have', have]) },
      );
      left += 1;
    }
  }

  const ans = bestR === -1 ? '' : s.slice(bestL, bestR + 1);
  tr.push(
    24,
    bestR === -1 ? '条件を満たす窓は見つからなかった。空文字を返す。' : `最小窓は "${ans}"（[${bestL}, ${bestR}]）。`,
    {
      arrays: [
        arr(sChars, {
          label: 's',
          marks:
            bestR === -1
              ? sChars.map((_, idx) => ({ index: idx, tone: 'muted' as const }))
              : sChars.map((_, idx) => ({
                  index: idx,
                  tone: idx >= bestL && idx <= bestR ? ('done' as const) : ('muted' as const),
                })),
        }),
      ],
    },
    { vars: vars(['答え', ans === '' ? '""' : ans, bestR === -1 ? 'warn' : 'done']) },
  );

  return tr.done(ans);
}

const codeTs = `function minWindow(s: string, t: string): string {
  const need = new Map<string, number>();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map<string, number>();
  let have = 0;
  const needKinds = need.size;
  let left = 0;
  let bestLen = Infinity;
  let bestL = 0;
  let bestR = -1;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    window.set(ch, (window.get(ch) ?? 0) + 1);
    if (need.has(ch) && window.get(ch) === need.get(ch)) {
      have += 1;
    }
    while (have === needKinds) {
      const len = right - left + 1;
      if (len < bestLen) {
        bestLen = len;
        bestL = left;
        bestR = right;
      }
      const leftCh = s[left];
      window.set(leftCh, (window.get(leftCh) ?? 0) - 1);
      if (need.has(leftCh) && (window.get(leftCh) ?? 0) < (need.get(leftCh) ?? 0)) {
        have -= 1;
      }
      left += 1;
    }
  }
  return bestR === -1 ? '' : s.slice(bestL, bestR + 1);
}`;

const codePython = `def min_window(s, t):
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    window = {}
    have = 0
    need_kinds = len(need)
    left = 0
    best_len = float('inf')
    best_l = 0
    best_r = -1
    for right, ch in enumerate(s):
        window[ch] = window.get(ch, 0) + 1
        if ch in need and window[ch] == need[ch]:
            have += 1
        while have == need_kinds:
            length = right - left + 1
            if length < best_len:
                best_len = length
                best_l = left
                best_r = right
            left_ch = s[left]
            window[left_ch] -= 1
            if left_ch in need and window[left_ch] < need[left_ch]:
                have -= 1
            left += 1
    return '' if best_r == -1 else s[best_l:best_r + 1]`;

const codeGo = `func minWindow(s string, t string) string {
	need := map[byte]int{}
	for i := 0; i < len(t); i++ {
		need[t[i]]++
	}
	window := map[byte]int{}
	have := 0
	needKinds := len(need)
	left := 0
	bestLen := len(s) + 1
	bestL := 0
	bestR := -1
	for right := 0; right < len(s); right++ {
		ch := s[right]
		window[ch]++
		if c, ok := need[ch]; ok && window[ch] == c {
			have++
		}
		for have == needKinds {
			length := right - left + 1
			if length < bestLen {
				bestLen = length
				bestL = left
				bestR = right
			}
			leftCh := s[left]
			window[leftCh]--
			if c, ok := need[leftCh]; ok && window[leftCh] < c {
				have--
			}
			left++
		}
	}
	if bestR == -1 {
		return ""
	}
	return s[bestL : bestR+1]
}`;

export const minimumWindowSubstring: Lesson = {
  id: 'minimum-window-substring',
  plate: 111,
  title: 'Minimum Window Substring',
  pattern: '必要文字カウント窓',
  category: 'array-string',
  difficulty: 'advanced',
  summary: 'need/have カウンタで t を満たす窓を見つけ、満たしている間は左を縮めて最小長を更新する。',
  tags: ['string', 'sliding-window', 'hash-map'],
  problem:
    '文字列 s と t が与えられる。t の全文字（重複回数込み）を含む s の最小部分文字列を返せ。存在しなければ空文字を返す。',
  inputSpec: '「s | t」の形式。例: ADOBECODEBANC | ABC',
  outputSpec: '最小窓の部分文字列。存在しなければ空文字。',
  constraints: ['1 ≤ s.length, t.length ≤ 10^5', 's と t は英字'],
  applicability: [
    '必要な要素の充足条件をカウンタで表せる。',
    '右端を伸ばすと充足しやすく、左端を縮めると不足しやすい単調性がある。',
  ],
  counterexamples: [
    '最小ではなく条件を満たす個数を数えるだけなら別集計で十分な場合がある。',
    '順序制約が厳密（部分列一致そのもの）な問題はこの窓とは別。',
  ],
  insight:
    '各文字の必要数 need と現在窓 window を持ち、必要数を満たした文字種の数 have を追う。have==needKinds の間は有効窓なので左を縮めて最小を更新する。',
  pitfalls: [
    'have を増減する条件は「ちょうど必要数に到達/下回った瞬間」に限定する。毎回数え直すと遅い/誤りやすい。',
    't に重複文字がある場合、種類数ではなく回数も満たす必要がある。',
  ],
  complexity: { time: 'O(|s| + |t|)', space: 'O(|s| + |t|)', note: '各ポインタは左右とも最大1回ずつ進む。' },
  bruteForce: {
    name: '全区間を確認',
    time: 'O(|s|^2 * Σ)',
    space: 'O(Σ)',
    description: 'すべての部分文字列について t を満たすか数え上げて最小を選ぶ。',
  },
  defaultInput: 'ADOBECODEBANC | ABC',
  presets: [
    { label: '基本', input: 'ADOBECODEBANC | ABC' },
    { label: '一致', input: 'a | a' },
    { label: 'なし', input: 'a | aa' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: 'ADOBECODEBANC | ABC', expect: 'BANC' },
    { label: '一致', input: 'a | a', expect: 'a' },
    { label: 'なし', input: 'a | aa', expect: '' },
  ],
};
