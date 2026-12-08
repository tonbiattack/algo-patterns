import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function longestPalindrome(s: string): string {
  let bestL = 0;
  let bestR = 0;

  const expand = (l: number, r: number): void => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l > bestR - bestL) {
        bestL = l;
        bestR = r;
      }
      l--;
      r++;
    }
  };

  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }

  return s.slice(bestL, bestR + 1);
}`;

const CODE_PYTHON = `def longest_palindrome(s: str) -> str:
    best_l = 0
    best_r = 0

    def expand(l: int, r: int) -> None:
        nonlocal best_l, best_r
        while l >= 0 and r < len(s) and s[l] == s[r]:
            if r - l > best_r - best_l:
                best_l = l
                best_r = r
            l -= 1
            r += 1

    for i in range(len(s)):
        expand(i, i)
        expand(i, i + 1)

    return s[best_l : best_r + 1]`;

const CODE_GO = `func longestPalindrome(s string) string {
    bestL, bestR := 0, 0

    expand := func(l, r int) {
        for l >= 0 && r < len(s) && s[l] == s[r] {
            if r-l > bestR-bestL {
                bestL = l
                bestR = r
            }
            l--
            r++
        }
    }

    for i := 0; i < len(s); i++ {
        expand(i, i)
        expand(i, i+1)
    }

    return s[bestL : bestR+1]
}`;

function parse(raw: string): string {
  const s = parseText(raw, { name: '文字列', max: 20 });
  if (!/^[a-zA-Z0-9]+$/.test(s)) {
    throw new InputError('文字列は英数字だけで入力してください（空白なし）。');
  }
  return s;
}

export const longestPalindromicSubstring: Lesson = {
  id: 'longest-palindromic-substring',
  plate: 161,
  title: '最長回文部分文字列',
  pattern: '中心拡張',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各位置を中心として左右に広げ、回文が続く限り伸ばす。奇数長と偶数長の両方を試して最長を残す。',
  tags: ['文字列', '回文', '中心拡張', '二ポインタ'],
  problem:
    '文字列 s が与えられる。s の連続部分文字列のうち、回文（前から読んでも後ろから読んでも同じ）で最も長いものを返せ。回文とは前後どちらから読んでも同じになる文字列を指す。',
  inputSpec: '英数字の文字列（1〜20 文字）',
  outputSpec: '最長回文部分文字列（同じ長さなら最初に見つかったもの）',
  constraints: ['1 ≤ s.length ≤ 20', 's は英数字のみ'],
  applicability: [
    '回文かどうかが「中心から左右対称」で局所的に確認できる',
    '部分文字列（連続）を扱う問題で、全区間 DP より実装を軽くしたい',
    '最長の長さだけでなく、実際の文字列も返したい',
  ],
  counterexamples: [
    '部分列（連続でなくてよい）なら中心拡張は使えず、別の DP が必要',
    '回文の個数だけを数えるなら、文字列自体を保持しなくてもよい',
    '非常に長い文字列で最悪ケースを避けたいなら Manacher 法などを検討する',
  ],
  insight:
    '回文は中心から左右に 1 文字ずつ同じなら伸ばせる。中心は文字そのもの（奇数長）と文字の間（偶数長）の 2 種類ある。各中心から広げるだけで、全ての回文候補を漏れなく調べられる。',
  pitfalls: [
    '偶数長の中心 (i, i+1) を試し忘れると "bb" のような答えを落とす',
    '最長更新は「拡張に成功したとき」に行う。範囲外に出た後ではない',
    '同じ長さで更新しないようにすると「最初に見つかったもの」を保てる',
  ],
  complexity: { time: 'O(n^2)', space: 'O(1)', note: '中心は 2n-1 個、各拡張は最大 n 文字。追加メモリは定数。' },
  bruteForce: {
    name: '全ての部分文字列を回文判定',
    time: 'O(n^3)',
    space: 'O(1)',
    description: '始点と終点の組を全列挙し、毎回その区間が回文かを確認する。',
  },
  defaultInput: 'babad',
  presets: [
    { label: '基本', input: 'babad' },
    { label: '偶数長', input: 'cbbd' },
    { label: '全体が回文', input: 'racecar' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const s = parse(raw);
    const builder = new TraceBuilder();
    let bestL = 0;
    let bestR = 0;

    const frame = (l: number, r: number, caption: string) => ({
      arrays: [
        arr(s.split(''), {
          label: 's（文字列）',
          pointers: [
            ...(l >= 0 && l < s.length ? [ptr(l, 'l')] : []),
            ...(r >= 0 && r < s.length && r !== l ? [ptr(r, 'r')] : r === l && l >= 0 ? [ptr(r, 'l=r')] : []),
          ],
          marks: [
            ...(bestL <= bestR
              ? Array.from({ length: bestR - bestL + 1 }, (_, k) => ({
                  index: bestL + k,
                  tone: 'done' as const,
                }))
              : []),
            ...(l >= 0 && l < s.length ? [{ index: l, tone: 'active' as const }] : []),
            ...(r >= 0 && r < s.length ? [{ index: r, tone: 'active' as const }] : []),
          ],
        }),
      ],
      caption,
    });

    builder.push(2, '最長回文の範囲を先頭 1 文字で初期化する', frame(0, 0, '初期状態'), {
      vars: vars(['bestL', 0], ['bestR', 0], ['best', s[0], 'done']),
    });

    const expand = (l0: number, r0: number, kind: string) => {
      let l = l0;
      let r = r0;
      builder.push(16, `中心 ${kind} (${l0}, ${r0}) から拡張を始める`, frame(l, r, `${kind}中心`), {
        vars: vars(['centerL', l0], ['centerR', r0]),
      });

      while (l >= 0 && r < s.length && s[l] === s[r]) {
        builder.push(6, `s[${l}]='${s[l]}' と s[${r}]='${s[r]}' が一致。回文が続く。`, frame(l, r, '一致して拡張'), {
          vars: vars(['l', l], ['r', r], ['match', `${s[l]}=${s[r]}`, 'compare']),
        });

        if (r - l > bestR - bestL) {
          bestL = l;
          bestR = r;
          builder.push(8, `長さ ${r - l + 1} で最長を更新: "${s.slice(bestL, bestR + 1)}"`, frame(l, r, '最長を更新'), {
            vars: vars(['bestL', bestL], ['bestR', bestR], ['best', s.slice(bestL, bestR + 1), 'active']),
          });
        } else {
          builder.push(8, `長さ ${r - l + 1} は最長 ${bestR - bestL + 1} 以下なので更新しない`, frame(l, r, '更新なし'), {
            vars: vars(['len', r - l + 1], ['bestLen', bestR - bestL + 1]),
          });
        }

        l--;
        r++;
      }

      if (l >= 0 && r < s.length) {
        builder.push(6, `s[${l}]='${s[l]}' と s[${r}]='${s[r]}' は不一致。ここで止まる。`, frame(l, r, '不一致で終了'), {
          vars: vars(['l', l], ['r', r], ['mismatch', `${s[l]}!=${s[r]}`, 'warn']),
        });
      } else {
        builder.push(6, '端に到達したのでこの中心の拡張を終える', frame(Math.max(0, l), Math.min(s.length - 1, r), '端に到達'), {
          vars: vars(['l', l], ['r', r]),
        });
      }
    };

    for (let i = 0; i < s.length; i++) {
      builder.push(16, `i=${i} を中心に調べる`, frame(i, i, `中心 i=${i}`), {
        vars: vars(['i', i, 'active']),
      });
      expand(i, i, '奇数');
      expand(i, i + 1, '偶数');
    }

    const ans = s.slice(bestL, bestR + 1);
    builder.push(21, `最長回文は "${ans}"（${bestL}..${bestR}）`, frame(bestL, bestR, '完了'), {
      vars: vars(['答え', ans, 'done'], ['長さ', ans.length, 'done']),
    });

    return builder.done(ans);
  },
  cases: [
    { label: '基本', input: 'babad', expect: 'bab' },
    { label: '偶数長', input: 'cbbd', expect: 'bb' },
    { label: '全体が回文', input: 'racecar', expect: 'racecar' },
    { label: '1 文字', input: 'a', expect: 'a' },
  ],
  related: ['palindromic-substrings', 'palindrome-check'],
};
