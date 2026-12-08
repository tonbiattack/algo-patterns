import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Input {
  s: string;
  k: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「文字列 | k」の形式です（例: AABABBA | 1）。');
  }
  const s = parseText(parts[0], { min: 1, max: 20, name: '文字列', allowSpace: false });
  const k = parseInteger(parts[1], { min: 0, max: 20, name: 'k' });
  return { s, k };
}

function run(raw: string): Trace {
  const { s, k } = parse(raw);
  const chars = s.split('');
  const t = new TraceBuilder();
  const counts = new Map<string, number>();
  let left = 0;
  let maxCount = 0;
  let best = 0;

  const frame = (l: number, r: number | null, marks: { index: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[]) => ({
    arrays: [
      arr(chars, {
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

  t.push(
    3,
    `left=0, maxCount=0, best=0。右端を伸ばしながら窓内の最大頻度文字を基準にする。`,
    frame(0, null, []),
    { vars: vars(['left', 0], ['maxCount', 0], ['k', k]) },
  );

  for (let right = 0; right < chars.length; right++) {
    const ch = chars[right];
    const nextCount = (counts.get(ch) ?? 0) + 1;
    counts.set(ch, nextCount);
    if (nextCount > maxCount) maxCount = nextCount;
    t.push(
      6,
      `right=${right} ('${ch}') を追加。count['${ch}']=${nextCount}、maxCount=${maxCount}。`,
      frame(left, right, [{ index: right, tone: 'active' }]),
      { vars: vars(['right', right], ['char', ch], ['maxCount', maxCount]) },
    );

    while (right - left + 1 - maxCount > k) {
      const leftCh = chars[left];
      const leftCount = (counts.get(leftCh) ?? 0) - 1;
      counts.set(leftCh, leftCount);
      t.push(
        9,
        `窓サイズ ${right - left + 1} - maxCount ${maxCount} > k(${k})。left=${left} ('${leftCh}') を外して縮める。`,
        frame(left, right, [
          { index: left, tone: 'warn' },
          { index: right, tone: 'active' },
        ]),
        { vars: vars(['left', left], ['right', right], ['window', right - left + 1], ['need', right - left + 1 - maxCount]) },
      );
      left += 1;
    }

    const windowLen = right - left + 1;
    if (windowLen > best) best = windowLen;
    t.push(
      13,
      `現在の有効な窓 [${left}, ${right}] 長さ=${windowLen}。best=${best}。`,
      frame(left, right, [{ index: right, tone: 'compare' }]),
      { vars: vars(['left', left], ['right', right], ['window', windowLen, 'compare'], ['best', best, 'done']) },
    );
  }

  t.push(
    15,
    `走査完了。置換 ${k} 回以内で作れる同一文字列の最長長さは ${best}。`,
    {
      arrays: [
        arr(chars, {
          label: 's',
          marks: chars.map((_, idx) => ({ index: idx, tone: 'done' as const })),
        }),
      ],
    },
    { vars: vars(['答え', best, 'done']) },
  );

  return t.done(String(best));
}

const codeTs = `function characterReplacement(s: string, k: number): number {
  const counts = new Map<string, number>();
  let left = 0;
  let maxCount = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    const next = (counts.get(ch) ?? 0) + 1;
    counts.set(ch, next);
    if (next > maxCount) maxCount = next;
    while (right - left + 1 - maxCount > k) {
      const leftCh = s[left];
      counts.set(leftCh, (counts.get(leftCh) ?? 0) - 1);
      left += 1;
    }
    const windowLen = right - left + 1;
    if (windowLen > best) best = windowLen;
  }
  return best;
}`;

const codePython = `def character_replacement(s, k):
    counts = {}
    left = 0
    max_count = 0
    best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        if counts[ch] > max_count:
            max_count = counts[ch]
        while (right - left + 1) - max_count > k:
            left_ch = s[left]
            counts[left_ch] -= 1
            left += 1
        window_len = right - left + 1
        if window_len > best:
            best = window_len
    return best`;

const codeGo = `func characterReplacement(s string, k int) int {
	counts := map[byte]int{}
	left := 0
	maxCount := 0
	best := 0
	for right := 0; right < len(s); right++ {
		ch := s[right]
		counts[ch]++
		if counts[ch] > maxCount {
			maxCount = counts[ch]
		}
		for (right-left+1)-maxCount > k {
			leftCh := s[left]
			counts[leftCh]--
			left++
		}
		windowLen := right - left + 1
		if windowLen > best {
			best = windowLen
		}
	}
	return best
}`;

export const longestRepeatingCharReplacement: Lesson = {
  id: 'longest-repeating-character-replacement',
  plate: 110,
  title: 'Longest Repeating Character Replacement',
  pattern: '窓＋最大頻度',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: 'スライディングウィンドウを保ち、(窓長 - 窓内最大頻度) が k を超えたら左を縮める。',
  tags: ['string', 'sliding-window', 'hash-map'],
  problem:
    '文字列 s と整数 k が与えられる。最大 k 文字まで別の文字に置換してよいとき、同じ文字だけからなる最長部分文字列の長さを返せ。',
  inputSpec: '「文字列 | k」の形式。例: AABABBA | 1',
  outputSpec: '条件を満たす最長長さを整数で返す。',
  constraints: ['1 ≤ s.length ≤ 10^5', 's は英字', '0 ≤ k ≤ s.length'],
  applicability: [
    '連続部分列（窓）に対する条件を保ちながら伸縮できる。',
    '窓が不正になったとき左端を進めれば再び正しくなる単調性がある。',
  ],
  counterexamples: [
    '置換ではなく削除/挿入など別操作が入ると条件式が変わる。',
    '部分列（連続でない）を扱う問題にはこの窓は使えない。',
  ],
  insight:
    '窓内で最も多い文字を残し、残り (窓長-maxCount) 文字を置換すれば全て同じ文字にできる。この必要置換数が k 以下である限り窓は有効。',
  pitfalls: [
    'maxCount を縮め時に厳密に戻さなくても、条件が緩む方向にしか働かないため best 更新には影響しない（この定番実装）。',
    'counts の減算後に left を進める順序を間違えない。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '文字種が英字なら counts は定数サイズ。' },
  bruteForce: {
    name: '全区間を試して頻度を数える',
    time: 'O(n² * Σ) など',
    space: 'O(Σ)',
    description: 'すべての部分文字列について頻度を数え、置換可能か判定する。',
  },
  defaultInput: 'AABABBA | 1',
  presets: [
    { label: '基本', input: 'AABABBA | 1' },
    { label: 'k=2', input: 'ABAB | 2' },
    { label: '全部同じ', input: 'AAAA | 0' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: 'AABABBA | 1', expect: '4' },
    { label: 'k=2', input: 'ABAB | 2', expect: '4' },
    { label: '置換不要', input: 'AAAA | 0', expect: '4' },
  ],
};
