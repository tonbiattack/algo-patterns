import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function countSubstrings(s: string): number {
  let count = 0;

  const expand = (l: number, r: number): void => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      count++;
      l--;
      r++;
    }
  };

  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }

  return count;
}`;

const CODE_PYTHON = `def count_substrings(s: str) -> int:
    count = 0

    def expand(l: int, r: int) -> None:
        nonlocal count
        while l >= 0 and r < len(s) and s[l] == s[r]:
            count += 1
            l -= 1
            r += 1

    for i in range(len(s)):
        expand(i, i)
        expand(i, i + 1)

    return count`;

const CODE_GO = `func countSubstrings(s string) int {
    count := 0

    expand := func(l, r int) {
        for l >= 0 && r < len(s) && s[l] == s[r] {
            count++
            l--
            r++
        }
    }

    for i := 0; i < len(s); i++ {
        expand(i, i)
        expand(i, i+1)
    }

    return count
}`;

function parse(raw: string): string {
  const s = parseText(raw, { name: '文字列', max: 20 });
  if (!/^[a-zA-Z0-9]+$/.test(s)) {
    throw new InputError('文字列は英数字だけで入力してください（空白なし）。');
  }
  return s;
}

export const palindromicSubstrings: Lesson = {
  id: 'palindromic-substrings',
  plate: 162,
  title: '回文部分文字列の数',
  pattern: '中心拡張で数える',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各位置を中心に左右へ広げ、一致するたびに回文を 1 つ数える。奇数長と偶数長の中心をすべて試す。',
  tags: ['文字列', '回文', '中心拡張', 'カウント'],
  problem:
    '文字列 s が与えられる。s の連続部分文字列のうち、回文になっているものは何個あるかを求めよ。同じ文字列でも位置が違えば別に数える。',
  inputSpec: '英数字の文字列（1〜20 文字）',
  outputSpec: '回文部分文字列の個数',
  constraints: ['1 ≤ s.length ≤ 20', 's は英数字のみ', '位置が異なれば同じ内容でも別に数える'],
  applicability: [
    '回文の個数を数えたいが、全部分文字列を作る必要はない',
    '中心から左右対称に広げると、回文を重複なく列挙できる',
    '最長回文と同じ「中心拡張」の考え方をカウントに使い回せる',
  ],
  counterexamples: [
    '部分列（飛び飛び）の回文数はこの方法では数えられない',
    '回文文字列そのものをすべて列挙して返すなら、出力サイズが大きくなりうる',
    '非常に長い文字列では O(n^2) でも重い場合があり、別手法を検討する',
  ],
  insight:
    '回文は必ず何らかの中心（1 文字 or 2 文字の間）から左右対称に広がる。中心を固定して一致する限り広げると、見つかるたびに新しい回文が 1 つ確定する。これを全中心で行えば数え漏れも重複もない。',
  pitfalls: [
    '偶数長の中心 (i, i+1) を忘れると "aa" のような回文を数え落とす',
    '一致しなくなったらその中心は即終了。回文の外側はもう回文にならない',
    '同じ文字が続く場合でも、位置が違う回文は別カウント（"aaa" は 6 個）',
  ],
  complexity: { time: 'O(n^2)', space: 'O(1)', note: '中心ごとに左右へ広げるだけで、追加メモリは定数。' },
  bruteForce: {
    name: '全ての部分文字列を回文判定',
    time: 'O(n^3)',
    space: 'O(1)',
    description: 'すべての (l, r) を試して回文判定する。判定の重複が多い。',
  },
  defaultInput: 'aaa',
  presets: [
    { label: '同じ文字', input: 'aaa' },
    { label: '混在', input: 'abc' },
    { label: '偶数あり', input: 'abba' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const s = parse(raw);
    const builder = new TraceBuilder();
    let count = 0;

    const frame = (l: number, r: number, caption: string) => ({
      arrays: [
        arr(s.split(''), {
          label: 's（文字列）',
          pointers: [
            ...(l >= 0 && l < s.length ? [ptr(l, 'l')] : []),
            ...(r >= 0 && r < s.length && r !== l ? [ptr(r, 'r')] : r === l && l >= 0 ? [ptr(r, 'l=r')] : []),
          ],
          marks: [
            ...(l >= 0 && l < s.length ? [{ index: l, tone: 'active' as const }] : []),
            ...(r >= 0 && r < s.length ? [{ index: r, tone: 'active' as const }] : []),
          ],
        }),
      ],
      caption,
    });

    builder.push(2, '回文の個数を 0 から数え始める', frame(-1, -1, '初期状態'), {
      vars: vars(['count', 0]),
    });

    const expand = (l0: number, r0: number, kind: string) => {
      let l = l0;
      let r = r0;
      builder.push(13, `中心 ${kind} (${l0}, ${r0}) から拡張を始める`, frame(l, r, `${kind}中心`), {
        vars: vars(['centerL', l0], ['centerR', r0], ['count', count]),
      });

      while (l >= 0 && r < s.length && s[l] === s[r]) {
        count++;
        builder.push(6, `s[${l}]='${s[l]}' と s[${r}]='${s[r]}' が一致。回文 "${s.slice(l, r + 1)}" をカウント。`, frame(l, r, '回文を発見'), {
          vars: vars(['l', l], ['r', r], ['palindrome', s.slice(l, r + 1), 'compare'], ['count', count, 'active']),
        });
        l--;
        r++;
      }

      if (l >= 0 && r < s.length) {
        builder.push(6, `s[${l}]='${s[l]}' と s[${r}]='${s[r]}' は不一致。拡張を止める。`, frame(l, r, '不一致で終了'), {
          vars: vars(['l', l], ['r', r], ['count', count]),
        });
      } else {
        builder.push(6, '端に到達したのでこの中心は終了', frame(Math.max(0, l), Math.min(s.length - 1, r), '端に到達'), {
          vars: vars(['count', count]),
        });
      }
    };

    for (let i = 0; i < s.length; i++) {
      builder.push(13, `i=${i} を中心に調べる`, frame(i, i, `中心 i=${i}`), {
        vars: vars(['i', i, 'active'], ['count', count]),
      });
      expand(i, i, '奇数');
      expand(i, i + 1, '偶数');
    }

    builder.push(18, `回文部分文字列は全部で ${count} 個`, frame(-1, -1, '完了'), {
      vars: vars(['答え', count, 'done']),
    });

    return builder.done(String(count));
  },
  cases: [
    { label: '同じ文字', input: 'aaa', expect: '6' },
    { label: '混在', input: 'abc', expect: '3' },
    { label: '偶数あり', input: 'abba', expect: '6' },
    { label: '1 文字', input: 'a', expect: '1' },
  ],
  related: ['longest-palindromic-substring', 'palindrome-check'],
};
