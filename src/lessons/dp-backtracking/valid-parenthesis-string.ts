import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const codeTs = `function checkValidString(s: string): boolean {
  let lo = 0;
  let hi = 0;
  for (const ch of s) {
    if (ch === '(') {
      lo++;
      hi++;
    } else if (ch === ')') {
      lo--;
      hi--;
    } else {
      lo--;
      hi++;
    }
    if (hi < 0) return false;
    if (lo < 0) lo = 0;
  }
  return lo === 0;
}`;

const codePython = `def check_valid_string(s: str) -> bool:
    lo = 0
    hi = 0
    for ch in s:
        if ch == '(':
            lo += 1
            hi += 1
        elif ch == ')':
            lo -= 1
            hi -= 1
        else:
            lo -= 1
            hi += 1
        if hi < 0:
            return False
        if lo < 0:
            lo = 0
    return lo == 0`;

const codeGo = `func checkValidString(s string) bool {
	lo := 0
	hi := 0
	for _, ch := range s {
		if ch == '(' {
			lo++
			hi++
		} else if ch == ')' {
			lo--
			hi--
		} else {
			lo--
			hi++
		}
		if hi < 0 {
			return false
		}
		if lo < 0 {
			lo = 0
		}
	}
	return lo == 0
}`;

function parse(raw: string): string {
  const s = parseText(raw, { name: '文字列', min: 1, max: 100, allowSpace: false });
  if (!/^[()*]+$/.test(s)) {
    throw new InputError('文字列は "(", ")", "*" のみで入力してください（例: (*))）。');
  }
  return s;
}

function run(raw: string): Trace {
  const s = parse(raw);
  const t = new TraceBuilder();
  const chars = s.split('');

  const frame = (i: number, verdict?: 'ok' | 'bad' | 'pending') => {
    const marks = chars.map((_, idx) => {
      if (idx < i) return { index: idx, tone: 'done' as const };
      if (idx === i) return { index: idx, tone: verdict === 'bad' ? ('warn' as const) : ('active' as const) };
      return { index: idx, tone: 'muted' as const };
    });
    return {
      arrays: [
        arr(chars, {
          label: '文字列 s',
          pointers: i < chars.length ? [{ index: i, label: 'i', tone: verdict === 'bad' ? 'warn' : 'active' }] : [],
          marks,
        }),
      ],
    };
  };

  let lo = 0;
  let hi = 0;
  t.push(2, '未確定の開き括弧数の下限 lo を 0 にする。', frame(0), {
    vars: vars(['s', `"${s}"`], ['lo', lo], ['hi', hi]),
  });
  t.push(3, '未確定の開き括弧数の上限 hi を 0 にする。', frame(0), {
    vars: vars(['lo', lo], ['hi', hi]),
  });

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    t.push(4, `i=${i} の文字 '${ch}' を見る。`, frame(i), {
      vars: vars(['i', i, 'active'], ['ch', `'${ch}'`], ['lo', lo], ['hi', hi]),
    });

    if (ch === '(') {
      lo++;
      hi++;
      t.push(6, "'(' なので開き括弧が1つ増える。lo, hi をそれぞれ +1 する。", frame(i), {
        vars: vars(['i', i], ['ch', `'${ch}'`], ['lo', lo, 'active'], ['hi', hi, 'active']),
      });
    } else if (ch === ')') {
      lo--;
      hi--;
      t.push(9, "')' なので開き括弧を1つ閉じる。lo, hi をそれぞれ -1 する。", frame(i), {
        vars: vars(['i', i], ['ch', `'${ch}'`], ['lo', lo, 'compare'], ['hi', hi, 'compare']),
      });
    } else {
      lo--;
      hi++;
      t.push(12, "'*' は ')' にも '(' にも空文字にもなれる。下限は -1、上限は +1 する。", frame(i), {
        vars: vars(['i', i], ['ch', "'*'"], ['lo', lo, 'compare'], ['hi', hi, 'compare']),
      });
    }

    if (hi < 0) {
      t.push(15, 'hi < 0 になった。")" が多すぎて "*" をどう解釈しても帳尻が合わない。false を返す。', frame(i, 'bad'), {
        vars: vars(['i', i], ['hi', hi, 'warn'], ['結果', 'false', 'warn']),
      });
      return t.done('false');
    }

    if (lo < 0) {
      lo = 0;
      t.push(16, 'lo < 0 なので 0 に切り上げる。開き括弧が足りない解釈は捨ててよい。', frame(i), {
        vars: vars(['i', i], ['lo', lo, 'done'], ['hi', hi]),
      });
    } else {
      t.push(16, `lo は ${lo} のまま（負ではない）。この時点で可能な開き括弧数の範囲は [${lo}, ${hi}]。`, frame(i), {
        vars: vars(['i', i], ['範囲', `[${lo}, ${hi}]`, 'done']),
      });
    }
  }

  const ok = lo === 0;
  t.push(18, ok ? '最後まで見て lo === 0。開き括弧をちょうど0にできる解釈があるので true。' : `最後まで見たが lo=${lo} > 0。開き括弧が余り、閉じきれないので false。`, frame(chars.length, ok ? 'ok' : 'bad'), {
    vars: vars(['lo', lo, ok ? 'done' : 'warn'], ['hi', hi], ['答え', ok ? 'true' : 'false', ok ? 'done' : 'warn']),
  });
  return t.done(ok ? 'true' : 'false');
}

export const validParenthesisString: Lesson = {
  id: 'valid-parenthesis-string',
  plate: 173,
  title: 'Valid Parenthesis String',
  pattern: 'Greedy Range（開き括弧数の上下限）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: "'(', ')', '*' からなる文字列が有効な括弧列になり得るかを、'*' の解釈で取りうる開き括弧数の範囲 [lo, hi] を貪欲に保って判定する。",
  tags: ['文字列', '貪欲法', 'スタック', 'DP'],
  problem:
    "'(' , ')' , '*' の 3 種類だけからなる文字列 s が与えられる。'*' は '(' にも ')' にも空文字列にも置き換えられる。\n\ns を有効な括弧列にできるなら true、できないなら false を返せ。有効な括弧列とは、空文字列、または '(' + 有効列 + ')'、または有効列の連結であるものをいう。",
  inputSpec:
    "1 行の文字列 s（'(', ')', '*' のみ）。例: (*))",
  outputSpec: "有効にできるなら 'true'、できないなら 'false'。",
  constraints: ['1 <= s.length <= 100', "s[i] は '(' / ')' / '*' のいずれか"],
  applicability: [
    "'*' のように複数の意味を持つ文字があり、あり得る状態を範囲でまとめられる。",
    '左から1回走査して、未解決の開き括弧数の最小・最大だけ分かればよい。',
    '全分岐を探索すると指数的になるが、状態を区間に圧縮できる。',
  ],
  counterexamples: [
    "'*' が無く通常の括弧判定だけなら、単純なカウンタまたはスタックで十分。",
    '括弧の種類が複数（() と [] など）ある場合、この範囲管理はそのまま使えない。',
    '具体的な有効な変形文字列そのものを1つ構成したい場合は、別途復元が必要。',
  ],
  insight:
    "'*' を '(' とみなすと開き括弧は増え、')' とみなすと減り、空なら変わらない。各位置で「あり得る開き括弧数」は連続した範囲 [lo, hi] になる。hi < 0 ならどんな解釈でも閉じすぎで即 false。lo は 0 未満を切り捨て（無理な解釈を捨てる）、最後に lo === 0 なら開き括弧をちょうどゼロにできる解釈が存在する。",
  pitfalls: [
    'lo を負のまま放置すると、存在しない解釈を引きずって誤判定する。0 未満になったら 0 に戻す。',
    'hi < 0 のチェックを lo の補正より先に行う。hi が負なら救いようがない。',
    "最後に hi >= 0 ではなく lo === 0 を見る。hi が残っていても「開き括弧が余るだけ」の可能性があり、有効とは限らない。",
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: 'n は文字列長。保持するのは lo と hi の2つだけ。' },
  bruteForce: {
    name: "全ての '*' の割り当てを試す",
    time: 'O(3^k * n)',
    space: 'O(n)',
    description: "'*' が k 個あると3通りずつ分岐して爆発する。範囲 [lo, hi] に圧縮すると1回の走査で済む。",
  },
  defaultInput: '(*))',
  presets: [
    { label: '基本（true）', input: '(*))' },
    { label: '全部スター', input: '***' },
    { label: '不可能（false）', input: ')(' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本', input: '(*))', expect: 'true' },
    { label: '単純な括弧', input: '()', expect: 'true' },
    { label: '閉じすぎ', input: ')(', expect: 'false' },
    { label: 'スターで調整', input: '(*()', expect: 'true' },
  ],
  related: ['generate-parentheses', 'generate-parentheses'],
};
