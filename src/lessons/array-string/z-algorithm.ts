import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function zAlgorithm(s: string): number[] {
  const n = s.length;
  const z: number[] = new Array(n).fill(0);
  let l = 0;
  let r = 0;
  for (let i = 1; i < n; i++) {
    if (i < r) {
      z[i] = Math.min(r - i, z[i - l]);
    }
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) {
      z[i]++;
    }
    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
    }
  }
  return z;
}`;

const CODE_PY = `def z_algorithm(s):
    n = len(s)
    z = [0] * n
    l = 0
    r = 0
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > r:
            l = i
            r = i + z[i]
    return z`;

const CODE_GO = `func zAlgorithm(s string) []int {
	n := len(s)
	z := make([]int, n)
	l, r := 0, 0
	for i := 1; i < n; i++ {
		if i < r {
			minv := r - i
			if z[i-l] < minv {
				minv = z[i-l]
			}
			z[i] = minv
		}
		for i+z[i] < n && s[z[i]] == s[i+z[i]] {
			z[i]++
		}
		if i+z[i] > r {
			l = i
			r = i + z[i]
		}
	}
	return z
}`;

function parse(raw: string): string {
  return parseText(raw, { name: '文字列', min: 1, max: 16, allowSpace: false });
}

function chars(s: string): string[] {
  return s.split('');
}

function run(raw: string): Trace {
  const s = parse(raw);
  const t = new TraceBuilder();
  const n = s.length;
  const z: number[] = new Array(n).fill(0);
  let l = 0;
  let r = 0;
  const sc = chars(s);

  const frame = (i: number | null, note: string) => ({
    arrays: [
      arr(sc, {
        label: 's',
        pointers: i === null ? [] : [ptr(i, 'i', 'active')],
        ranges: r > l && i !== null ? [range(l, Math.min(r - 1, n - 1), '[l,r)', 'compare')] : [],
        marks: i === null ? [] : [{ index: i, tone: 'active' as const }],
      }),
      arr(z, {
        label: 'z',
        pointers: i === null ? [] : [ptr(i, 'i', 'active')],
        marks: z.map((v, idx) => (idx === 0 ? { index: idx, tone: 'muted' as const } : v > 0 ? { index: idx, tone: 'done' as const } : { index: idx, tone: 'muted' as const })),
      }),
    ],
    caption: note,
  });

  t.push(2, `文字列 "${s}"（長さ ${n}）の Z 配列を作る。z[i] は s と s[i..] の先頭一致長。`, frame(null, '初期化'), {
    vars: vars(['n', n]),
  });

  for (let i = 1; i < n; i++) {
    t.push(6, `i=${i} を処理する。現在の Z ボックスは [l=${l}, r=${r})。`, frame(i, `i=${i}`), {
      vars: vars(['i', i], ['l', l], ['r', r]),
    });

    if (i < r) {
      const before = z[i];
      z[i] = Math.min(r - i, z[i - l]);
      t.push(7, `i がボックス内なので初期値を min(r-i, z[i-l]) = min(${r - i}, ${z[i - l]}) = ${z[i]} にする。`, frame(i, 'ボックス内で初期化'), {
        vars: vars(['z[i-l]', z[i - l]], ['r-i', r - i], ['z[i]', z[i], 'compare']),
        detail: `対応する位置 i-l=${i - l} の結果を再利用できる。`,
      });
      if (before !== z[i]) {
        // no-op marker just for clarity in flow; step already recorded
      }
    }

    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) {
      t.push(10, `s[${z[i]}]='${s[z[i]]}' と s[${i + z[i]}]='${s[i + z[i]]}' が一致するので z[${i}] を伸ばす。`, frame(i, '一致を伸ばす'), {
        vars: vars(['比較1', s[z[i]]], ['比較2', s[i + z[i]]], ['z[i]', z[i] + 1, 'active']),
      });
      z[i]++;
    }

    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
      t.push(13, `一致範囲が右に伸びたので Z ボックスを [l=${l}, r=${r}) に更新する。`, frame(i, 'ボックス更新'), {
        vars: vars(['l', l, 'done'], ['r', r, 'done']),
      });
    }

    t.push(16, `i=${i} の結果は z[${i}] = ${z[i]}。`, frame(i, '確定'), {
      vars: vars(['z[i]', z[i], 'done']),
    });
  }

  t.push(18, `Z 配列は [${z.join(', ')}]。`, frame(null, '完了'), {
    vars: vars(['答え', z.join(', '), 'done']),
  });

  return t.done(z.join(', '));
}

export const zAlgorithm: Lesson = {
  id: 'z-algorithm',
  plate: 45,
  title: 'Z algorithm',
  pattern: 'Z Algorithm — 先頭一致長の配列',
  category: 'array-string',
  difficulty: 'advanced',
  summary: '各位置から先頭と何文字一致するかを、既知の一致範囲（Z ボックス）を再利用して求める。',
  tags: ['Z Algorithm', '文字列', '前処理'],
  problem:
    '文字列 s の各位置 i について、「s と s[i..] が先頭から何文字一致するか」をまとめて知りたい。長さ n の配列 z を返せ。z[0] は 0 とする。',
  inputSpec: '1 つの文字列を入力する（英小文字想定）。例: aabxaab',
  outputSpec: 'Z 配列をカンマ区切りで返す。z[0] は 0。',
  constraints: ['1 ≤ 文字列長 ≤ 10^5（教材例は短い）', 'z[0] は 0 と定義する', '比較は文字の一致のみ'],
  applicability: [
    '文字列の接頭辞一致長を全位置で使いたい。',
    'パターン検索を「pattern + $ + text」で解きたい。',
    '過去の一致範囲を再利用して比較回数を減らしたい。',
  ],
  counterexamples: [
    '必要なのが 1 箇所の比較だけなら、前処理のコストが見合わないことがある。',
    '複数パターンを同時に検索するなら別の構造が向く。',
    '文字の同値ではなく編集距離を測りたい問題には使えない。',
  ],
  insight:
    'すでに先頭と一致すると分かっている区間 [l, r) の中では、対応する前方位置の z 値を再利用できる。ボックスの外に出た分だけ実際に比較すればよい。',
  pitfalls: [
    'z[0] を文字列長にすると実装が分岐するため、この教材では 0 に固定する。',
    '初期値は min(r-i, z[i-l]) で、ボックスの外までは使えない。',
    'while で伸ばしたら、ボックスが右に伸びたときだけ l, r を更新する。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: 'r は増えるだけなので、文字比較の合計は線形に収まる。' },
  bruteForce: {
    name: '各位置から毎回比べる',
    time: 'O(n^2)',
    space: 'O(n)',
    description: 'i ごとに先頭から一致する長さを数える。繰り返しの多い文字列で無駄が出る。',
  },
  defaultInput: 'aabxaab',
  presets: [
    { label: '基本', input: 'aabxaab' },
    { label: '同じ文字', input: 'aaaaa' },
    { label: '繰り返し', input: 'abacabac' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'aabxaab', expect: '0, 1, 0, 0, 3, 1, 0' },
    { label: '同じ文字', input: 'aaaaa', expect: '0, 4, 3, 2, 1' },
    { label: '1 文字', input: 'z', expect: '0' },
    { label: '繰り返し', input: 'abacabac', expect: '0, 0, 1, 0, 4, 0, 1, 0' },
  ],
  related: ['kmp-search', 'rolling-hash'],
};