import type { Lesson } from '../../engine/lesson';
import { arr, ptr, stack, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface RpnInput {
  tokens: string[];
}

const OPS = new Set(['+', '-', '*', '/']);

function parse(raw: string): RpnInput {
  const text = parseText(raw, { name: 'RPN式', min: 1, max: 80, allowSpace: true });
  const tokens = text
    .split(/[\s,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (tokens.length === 0) throw new InputError('RPN式が空です。例: 2, 1, +, 3, *');
  for (const token of tokens) {
    if (OPS.has(token)) continue;
    if (!/^-?\d+$/.test(token)) {
      throw new InputError(`「${token}」は整数または演算子(+ - * /)ではありません。`);
    }
  }
  return { tokens };
}

function apply(op: string, a: number, b: number): number {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  return Math.trunc(a / b);
}

function run(raw: string): Trace {
  const { tokens } = parse(raw);
  const t = new TraceBuilder();
  const st: number[] = [];

  const frame = (i: number, note: string) => ({
    arrays: [
      arr(tokens, {
        label: 'tokens',
        pointers: i >= 0 && i < tokens.length ? [ptr(i, 'i', 'active')] : [],
        marks: tokens.map((_, idx) =>
          idx < i ? { index: idx, tone: 'muted' as const } : idx === i ? { index: idx, tone: 'active' as const } : { index: idx, tone: 'compare' as const },
        ),
      }),
    ],
    lists: [
      stack(st.map((v) => String(v)), {
        label: 'stack（数値）',
        marks: st.length > 0 ? [{ index: st.length - 1, tone: 'active' as const }] : [],
      }),
    ],
    caption: note,
  });

  t.push(2, '空のスタックを用意する。左からトークンを読む。', frame(0, '初期状態'), {
    vars: vars(['tokens', tokens.join(' ')]),
  });

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!OPS.has(token)) {
      const value = Number(token);
      st.push(value);
      t.push(5, `「${token}」は数値。スタックに push する。`, frame(i, '数値を積む'), {
        vars: vars(['token', token], ['stack top', value, 'active']),
      });
      continue;
    }

    const b = st.pop();
    const a = st.pop();
    if (a === undefined || b === undefined) {
      throw new InputError('演算子の前に数値が足りません。RPN式を確認してください。');
    }
    const result = apply(token, a, b);
    t.push(
      8,
      `「${token}」は演算子。${a} と ${b} を pop して ${a} ${token} ${b} = ${result} を計算する。`,
      frame(i, '2つ取り出して計算'),
      { vars: vars(['a', a], ['b', b], ['op', token]) },
    );
    st.push(result);
    t.push(11, `計算結果 ${result} を push する。`, frame(i, '結果を積む'), {
      vars: vars(['push', result, 'done'], ['stack size', st.length]),
    });
  }

  const answer = st.length === 1 ? st[0] : st[st.length - 1];
  if (st.length !== 1) {
    throw new InputError('RPN式が不正です。評価後にスタックへ1つだけ残る必要があります。');
  }
  t.push(14, `全トークンを処理した。スタックに残った ${answer} が答え。`, frame(tokens.length, '完了'), {
    vars: vars(['答え', answer, 'done']),
  });
  return t.done(String(answer));
}

const codeTs = `function evalRPN(tokens: string[]): number {
  const stack: number[] = [];
  for (const token of tokens) {
    if (token === '+' || token === '-' || token === '*' || token === '/') {
      const b = stack.pop() as number;
      const a = stack.pop() as number;
      let value = 0;
      if (token === '+') value = a + b;
      else if (token === '-') value = a - b;
      else if (token === '*') value = a * b;
      else value = Math.trunc(a / b);
      stack.push(value);
    } else {
      stack.push(Number(token));
    }
  }
  return stack[stack.length - 1];
}

console.log(evalRPN(['2', '1', '+', '3', '*']));`;

const codePython = `def eval_rpn(tokens: list[str]) -> int:
    stack: list[int] = []
    for token in tokens:
        if token in {"+", "-", "*", "/"}:
            b = stack.pop()
            a = stack.pop()
            if token == "+":
                value = a + b
            elif token == "-":
                value = a - b
            elif token == "*":
                value = a * b
            else:
                value = int(a / b)
            stack.append(value)
        else:
            stack.append(int(token))
    return stack[-1]

print(eval_rpn(["2", "1", "+", "3", "*"]))`;

const codeGo = `package main

import (
	"fmt"
	"strconv"
)

func evalRPN(tokens []string) int {
	stack := []int{}
	for _, token := range tokens {
		switch token {
		case "+", "-", "*", "/":
			b := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			a := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			value := 0
			if token == "+" {
				value = a + b
			} else if token == "-" {
				value = a - b
			} else if token == "*" {
				value = a * b
			} else {
				value = a / b
			}
			stack = append(stack, value)
		default:
			n, _ := strconv.Atoi(token)
			stack = append(stack, n)
		}
	}
	return stack[len(stack)-1]
}

func main() {
	fmt.Println(evalRPN([]string{"2", "1", "+", "3", "*"}))
}`;

export const evaluateRpn: Lesson = {
  id: 'evaluate-reverse-polish-notation',
  plate: 113,
  title: 'Evaluate Reverse Polish Notation',
  pattern: 'Stack — 後置記法の評価',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '逆ポーランド記法は、数値を積み、演算子が来たら直前の2つを取り出して計算結果を戻すだけで評価できる。',
  tags: ['スタック', '逆ポーランド記法', '式評価'],
  problem:
    '逆ポーランド記法（RPN）のトークン列が与えられる。各トークンは整数または四則演算子 + - * / のいずれか。式を評価した結果を返せ。除算は 0 に向かって切り捨てる。',
  inputSpec: '空白またはカンマ区切りのトークン列。例: 2, 1, +, 3, *',
  outputSpec: '評価結果の整数（文字列）',
  constraints: [
    '1 ≤ トークン数 ≤ 30',
    '整数トークンは -200 以上 200 以下',
    '演算子は + - * / のみ',
    '与えられる式は常に有効な RPN',
  ],
  applicability: [
    '演算子が来た時点で、直前の未処理オペランド2つが確定している',
    '括弧や優先順位を持つ中置記法を、スタックで素直に評価したい',
    '左から1回読むだけで完結する',
  ],
  counterexamples: [
    '中置記法をそのまま評価する問題では、優先順位や括弧の処理が別に必要',
    '演算子が可変個の引数を取る場合は、取り出す個数の管理が変わる',
    '0 除算が起こりうる入力は、この教材の前提では扱わない',
  ],
  insight:
    'RPN では演算子が現れた瞬間に必要なオペランド2つがスタックの上にある。だから「数値は push、演算子は pop 2回して計算し push」を繰り返すだけで、式全体が自然に評価される。',
  pitfalls: [
    '引き算・割り算は順序が重要。先に pop した値が右辺 b、次が左辺 a',
    '割り算は 0 に向かって切り捨てる（Math.trunc / int(a / b)）',
    '評価後にスタックへ複数値が残る入力は不正な RPN',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各トークンを1回処理し、スタックは最大でオペランド数だけ伸びる。' },
  bruteForce: {
    name: '文字列を書き換えながら簡約',
    time: 'O(n^2)',
    space: 'O(n)',
    description: '「数値 数値 演算子」の並びを探して都度置き換える方法は、探索と再構築の繰り返しで無駄が多い。',
  },
  defaultInput: '2, 1, +, 3, *',
  presets: [
    { label: '基本', input: '2, 1, +, 3, *' },
    { label: '長め', input: '4, 13, 5, /, +' },
    { label: '負数を含む', input: '10, 6, 9, 3, +, -11, *, /, *, 17, +, 5, +' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本', input: '2, 1, +, 3, *', expect: '9' },
    { label: '除算あり', input: '4, 13, 5, /, +', expect: '6' },
    { label: '負数混在', input: '10, 6, 9, 3, +, -11, *, /, *, 17, +, 5, +', expect: '22' },
  ],
  related: ['valid-parentheses', 'next-greater'],
};
