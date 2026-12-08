import type { Lesson } from '../../engine/lesson';
import { bits, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function hammingWeight(n: number): number {
  let count = 0;
  let value = n;
  while (value > 0) {
    count += value & 1;
    value = Math.floor(value / 2);
  }
  return count;
}

hammingWeight(11);`;

const CODE_PYTHON = `def hamming_weight(n: int) -> int:
    count = 0
    value = n
    while value > 0:
        count += value & 1
        value //= 2
    return count


hamming_weight(11)`;

const CODE_GO = `func hammingWeight(n int) int {
  count := 0
  value := n
  for value > 0 {
    count += value & 1
    value /= 2
  }
  return count
}

// 使用例: hammingWeight(11) は 3 を返す`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'n' });
  if (n < 0) throw new InputError('n は 0 以上の整数にしてください。');
  if (n > 255) throw new InputError('図で追えるように、n は 0〜255 にしてください。');
  return n;
}

function toBits(value: number): (0 | 1)[] {
  return Array.from({ length: 8 }, (_, i) => (((value >> (7 - i)) & 1) as 0 | 1));
}

function bin(value: number): string {
  return value.toString(2).padStart(8, '0');
}

export const numberOfOneBits: Lesson = {
  id: 'number-of-1-bits',
  plate: 190,
  title: '1 のビット数',
  pattern: 'ビット走査 — 最下位ビットを数える',
  category: 'bit',
  difficulty: 'basic',
  summary: '整数を 2 進数で見て、最下位ビットが 1 かを調べながら右へずらし、1 の個数を数える。',
  tags: ['ビット演算', 'シフト', '最下位ビット'],
  problem:
    '非負整数 n が与えられる。n を 2 進数で表したとき、1 であるビットの個数（ハミング重み）を求めよ。2 進表記の各ビットを 1 つずつ確認して数える。',
  inputSpec: '非負整数 n（0〜255）',
  outputSpec: '1 のビット数',
  constraints: ['0 ≤ n ≤ 255', '入力は 10 進整数'],
  applicability: [
    '整数を 2 進数の各桁として順に調べたい',
    '最下位ビットの取り出し（n & 1）と右シフトを組み合わせられる',
    'ビット数が固定幅なら、定数回の操作で数えられる',
  ],
  counterexamples: [
    '1 の個数を何度も問い合わせるなら、先にテーブル（counting-bits）を作る方が効率的',
    '32 ビット全体で連続する 1 の長さなどを求めたい場合は、別の走査が必要',
  ],
  insight:
    'n & 1 は最下位ビットだけを取り出す。1 なら数を増やし、次に n を右へ 1 ビットずらして同じことを繰り返すと、すべての桁を一度ずつ確認できる。',
  pitfalls: [
    'n = 0 のときはループに入らず答えは 0',
    '右シフトは最下位ビットを捨てる。符号付き右シフトと論理右シフトの違いに注意（この範囲では同じ）',
    'count += n & 1 は「1 なら +1、0 なら +0」という意味',
  ],
  complexity: { time: 'O(k)', space: 'O(1)', note: 'k はビット幅（この教材では最大 8 ビット）。各ビットを 1 回ずつ見る。' },
  bruteForce: {
    name: '2 進文字列に変換して数える',
    time: 'O(k)',
    space: 'O(k)',
    description: '2 進文字列を作って "1" を数える。簡単だが、文字列を生成する分だけ余分なメモリを使う。',
  },
  defaultInput: '11',
  presets: [
    { label: '基本 (11)', input: '11' },
    { label: '0', input: '0' },
    { label: '全部1 (255)', input: '255' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n = parse(raw);
    let count = 0;
    let value = n;
    const builder = new TraceBuilder();

    const frame = (caption: string) => ({
      bits: bits(toBits(value), {
        label: 'value のビット（左が上位）',
        valueLabel: `value = ${value}（0b${bin(value)}）`,
      }),
      caption,
    });

    builder.push(2, '1 の個数を 0 で初期化する', frame('数え始める準備'), {
      vars: vars(['count', 0]),
    });

    builder.push(3, `調べる値を n = ${n} にする`, frame(`0b${bin(value)} を調べる`), {
      vars: vars(['n', n], ['value', value]),
    });

    let stepGuard = 0;
    while (value > 0) {
      if (stepGuard++ > 20) break;
      const lowest = value & 1;
      builder.push(4, `value = ${value} は 0 より大きいので続ける`, frame('最下位ビットを確認する'), {
        vars: vars(['value', value, 'active'], ['count', count]),
      });

      count += lowest;
      builder.push(5, `最下位ビットは ${lowest}。count に足して ${count} になる`, frame(lowest === 1 ? '1 だったので数える' : '0 なので数えない'), {
        vars: vars(['value & 1', lowest, lowest === 1 ? 'done' : 'muted'], ['count', count, lowest === 1 ? 'done' : 'muted']),
      });

      value = Math.floor(value / 2);
      builder.push(6, `右へ 1 ビットずらして value = ${value} にする`, frame('次の桁へ進む'), {
        vars: vars(['value', value], ['count', count]),
        detail: '右シフトで最下位ビットが捨てられ、次の桁が最下位に来る。',
      });
    }

    builder.push(8, `value が 0 になったので終了。答えは ${count}`, frame('すべての桁を確認した'), {
      vars: vars(['答え', count, 'done']),
    });

    return builder.done(String(count));
  },
  cases: [
    { label: '0', input: '0', expect: '0' },
    { label: '11 (1011)', input: '11', expect: '3' },
    { label: '1', input: '1', expect: '1' },
    { label: '255 (全部1)', input: '255', expect: '8' },
  ],
  related: ['single-number', 'counting-bits'],
};
