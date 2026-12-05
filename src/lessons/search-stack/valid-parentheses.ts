import type { Lesson } from '../../engine/lesson';
import { ptr, stack, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];

  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      continue;
    }

    if (stack.pop() !== pairs[ch]) {
      return false;
    }
  }

  return stack.length === 0;
}`;

const CODE_PYTHON = `def is_valid(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    stack: list[str] = []

    for ch in s:
        if ch in '([{':
            stack.append(ch)
            continue

        if not stack or stack.pop() != pairs[ch]:
            return False

    return len(stack) == 0`;

const CODE_GO = `func isValid(s string) bool {
  pairs := map[byte]byte{')': '(', ']': '[', '}': '{'}
  stack := []byte{}

  for i := 0; i < len(s); i++ {
    ch := s[i]
    if ch == '(' || ch == '[' || ch == '{' {
      stack = append(stack, ch)
      continue
    }

    if len(stack) == 0 || stack[len(stack)-1] != pairs[ch] {
      return false
    }
    stack = stack[:len(stack)-1]
  }

  return len(stack) == 0
}`;

const ALLOWED = new Set(['(', ')', '[', ']', '{', '}']);
const CLOSING = new Set([')', ']', '}']);

function parse(raw: string): string {
  const s = parseText(raw, { name: '括弧列', min: 1, max: 12 });
  for (const ch of s) {
    if (!ALLOWED.has(ch)) {
      throw new InputError(`括弧以外の文字「${ch}」が含まれています。()[]{} だけで入力してください。`);
    }
  }
  return s;
}

export const validParentheses: Lesson = {
  id: 'valid-parentheses',
  plate: 36,
  title: '括弧の対応をスタックで確かめる',
  pattern: 'Stack — 後入れ先出し',
  category: 'search-stack',
  difficulty: 'basic',
  summary: '開き括弧は積み、閉じ括弧が来たら直前の開き括弧と照合する。最後にスタックが空なら対応が取れている。',
  tags: ['スタック', '対応検査', 'LIFO'],
  problem:
    '()[]{} だけでできた文字列 s が与えられる。すべての開き括弧が正しい順序で閉じられているかを判定せよ。対応が取れていれば true、そうでなければ false を返す。',
  inputSpec: '括弧だけの文字列（1〜12 文字）',
  outputSpec: '対応が取れていれば true、破れていれば false',
  constraints: [
    '1 ≤ 文字数 ≤ 12',
    '使える文字は ( ) [ ] { } のみ',
    '閉じ括弧は直前の開き括弧と種類まで一致する必要がある',
  ],
  applicability: [
    '「直近に開いたもの」から順に閉じていく構造（入れ子）',
    '閉じる側が来たときに、直前の 1 つだけ見れば足りる',
    '途中で破れたら、それ以上読む必要がない',
  ],
  counterexamples: [
    '対応の順序を無視してよい問題（「種類ごとの数が合っているか」だけ）ではスタックは不要',
    '括弧が 1 種類だけで、どこにも入れ子がないなら、深さのカウンタで足りる',
    '閉じた後に「どの開き括弧と対応したか」を後から使いたい場合は、位置も積む必要がある',
  ],
  insight:
    '閉じ括弧に対応するのは、まだ閉じていない開き括弧のうち最後に現れたもの。これはまさにスタックの後入れ先出しの順序なので、積んで先頭を比べるだけでよい。',
  pitfalls: [
    '空のスタックから pop すると undefined になる。照合の前に空かどうかを見る（本図版は比較結果が不一致になるので false になる）',
    '最後にスタックが空かどうかを忘れると、開き括弧が余っている文字列を true にしてしまう',
    '文字を 1 つずつ読むとき、閉じ括弧を push してしまう分岐の書き間違いに注意',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '最悪で開き括弧の数だけスタックに積まれる。' },
  bruteForce: {
    name: '対応する閉じ括弧を総当たりで探す',
    time: 'O(n²)',
    space: 'O(n)',
    description: '各閉じ括弧について、対応する開き括弧を前から探すと、入れ子のたびに同じ範囲を読み直すことになる。',
  },
  defaultInput: '([])',
  presets: [
    { label: '正しい入れ子', input: '{[()()]}' },
    { label: '順序が違う', input: '([)]' },
    { label: '閉じ忘れ', input: '[' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const s = parse(raw);
    const builder = new TraceBuilder();
    const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
    const items: string[] = [];

    const frame = (index: number, caption: string) => ({
      lists: [
        stack(items, {
          label: 'stack（まだ閉じていない開き括弧）',
          marks: items.length > 0 ? [{ index: items.length - 1, tone: 'active' as const }] : [],
        }),
      ],
      arrays: [
        {
          kind: 'array' as const,
          label: 's',
          values: s.split(''),
          pointers: index >= 0 ? [ptr(index, 'ch' as string)] : [],
          size: 'sm' as const,
        },
      ],
      caption,
    });

    builder.push(2, '閉じ括弧 → 対応する開き括弧の表を用意する', frame(-1, '文字列を左から読む'), {
      vars: vars(['s', `"${s}"`]),
    });
    builder.push(3, 'スタックは空から始める', frame(-1, '開き括弧を積む場所'), {
      vars: vars(['stack', '空']),
    });

    let broken = false;
    for (let i = 0; i < s.length && !broken; i++) {
      const ch = s[i];
      builder.push(5, `ch = "${ch}"`, frame(i, `${i + 1} 文字目を読む`), { vars: vars(['ch', `"${ch}"`]) });

      if (!CLOSING.has(ch)) {
        items.push(ch);
        builder.push(6, '開き括弧なので、閉じるまで保留する', frame(i, '開き括弧は積む'), {
          vars: vars(['stack.length', items.length]),
        });
        builder.push(7, `"${ch}" を積む`, frame(i, '直近の開き括弧が上に来る'), {
          vars: vars(['stack', items.join(' ') || '空', 'active']),
        });
        continue;
      }

      const expected = pairs[ch];
      const top = items.pop();
      if (top !== expected) {
        broken = true;
        builder.push(11, `上は ${top ? `"${top}"` : '空'}。期待は "${expected}"`, frame(i, '対応が破れた'), {
          vars: vars(['上', top ? `"${top}"` : '空', 'warn'], ['期待', `"${expected}"`]),
        });
        builder.push(12, 'この時点で false を返す', frame(i, '閉じ方が一致しない'), {
          vars: vars(['答え', 'false', 'warn']),
        });
        break;
      }

      builder.push(11, `"${ch}" は "${expected}" と対応する`, frame(i, '1 組閉じた'), {
        vars: vars(['取り出し', `"${top}"`, 'done'], ['期待', `"${expected}"`]),
      });
    }

    if (!broken) {
      const ok = items.length === 0;
      builder.push(
        16,
        ok ? 'スタックが空。すべて対応した' : `スタックに ${items.join(' ')} が残っている`,
        frame(-1, ok ? '対応が取れている' : '開き括弧が閉じられていない'),
        { vars: vars(['答え', ok ? 'true' : 'false', ok ? 'done' : 'warn']) },
      );
      return builder.done(ok ? 'true' : 'false');
    }

    return builder.done('false');
  },
  cases: [
    { label: '1 組', input: '()', expect: 'true' },
    { label: '3 種類', input: '()[]{}', expect: 'true' },
    { label: '種類違い', input: '(]', expect: 'false' },
    { label: '交差', input: '([)]', expect: 'false' },
    { label: '閉じ忘れ', input: '[', expect: 'false' },
    { label: '入れ子', input: '([])', expect: 'true' },
    { label: '複数の入れ子', input: '{[()()]}', expect: 'true' },
  ],
  related: ['two-sum', 'next-greater'],
};
