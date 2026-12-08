import type { Lesson } from '../../engine/lesson';
import { bits, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function reverseBits(n: number): number {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n = n >>> 1;
  }
  return result >>> 0;
}

reverseBits(43261596);`;

const CODE_PYTHON = `def reverse_bits(n: int) -> int:
    result = 0
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    return result


reverse_bits(43261596)`;

const CODE_GO = `func reverseBits(num uint32) uint32 {
  var result uint32 = 0
  for i := 0; i < 32; i++ {
    result = (result << 1) | (num & 1)
    num >>= 1
  }
  return result
}

// 使用例: reverseBits(43261596) は 964176192 を返す`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'n' });
  if (n < 0) throw new InputError('n は 0 以上の整数にしてください。');
  if (n > 0xffffffff) throw new InputError('n は 32 ビット符号なし整数（0〜4294967295）の範囲にしてください。');
  return n >>> 0;
}

function toBits8(value: number): (0 | 1)[] {
  return Array.from({ length: 8 }, (_, i) => (((value >>> (7 - i)) & 1) as 0 | 1));
}

function bin8(value: number): string {
  return (value >>> 0).toString(2).padStart(8, '0');
}

export const reverseBits: Lesson = {
  id: 'reverse-bits',
  plate: 191,
  title: 'ビットの反転',
  pattern: 'ビット走査 — 取り出して積み上げる',
  category: 'bit',
  difficulty: 'basic',
  summary: '32 ビット整数の最下位ビットを順に取り出して result の末尾に積み、全体のビット順を反転する。',
  tags: ['ビット演算', 'シフト', '32ビット'],
  problem:
    '32 ビット符号なし整数 n が与えられる。n のビット列を左右反転した値を 10 進整数として返せ。反転では最下位ビットが最上位ビットの位置へ移る。',
  inputSpec: '32 ビット符号なし整数 n（0〜4294967295）',
  outputSpec: 'ビット反転後の 10 進整数',
  constraints: ['入力は 32 ビット符号なし整数として扱う', '出力も 32 ビット符号なし整数'],
  applicability: [
    '固定幅ビット列の順序を逆にしたい',
    '最下位ビットを取り出し、結果を左シフトして積み上げられる',
    '32 回の固定ループで決定的に処理できる',
  ],
  counterexamples: [
    '可変長のビット列で幅が不明な場合は、何ビット反転するかを別途決める必要がある',
    '10 進の桁を反転する問題（Reverse Integer）とは扱う対象が違う',
  ],
  insight:
    'n の最下位ビットを 1 つ取り出して result の末尾に足し、result を左に伸ばしていく。これを 32 回繰り返すと、最初に取り出した n の最下位が result の最上位に来て、全体が反転する。',
  pitfalls: [
    '32 ビットすべてを処理する必要がある。先頭の 0 も反転後は末尾に移る',
    'JavaScript では >> は符号付き、>>> は符号なしシフト。符号なし整数として扱うには >>> 0 で正規化する',
    'n を右シフトしながら result を左シフトするので、役割を混同しない',
  ],
  complexity: { time: 'O(1)', space: 'O(1)', note: '32 回の固定ループ。入力サイズに依存しない定数時間。' },
  bruteForce: {
    name: '文字列にして反転する',
    time: 'O(1)',
    space: 'O(1)',
    description: '32 桁の 2 進文字列に変換して反転し、数値に戻す。分かりやすいが、文字列生成が入る。',
  },
  defaultInput: '43261596',
  presets: [
    { label: '例 (43261596)', input: '43261596' },
    { label: '1', input: '1' },
    { label: '0', input: '0' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const original = parse(raw);
    let n = original >>> 0;
    let result = 0 >>> 0;
    const builder = new TraceBuilder();

    const frame = (caption: string) => ({
      bits: bits(toBits8(result >>> 24), {
        label: 'result の上位 8 ビット（反転結果が積み上がる側）',
        valueLabel: `result = ${result >>> 0}（上位8bit 0b${bin8((result >>> 24) & 0xff)}）`,
      }),
      caption,
    });

    builder.push(2, 'result を 0 で初期化する', frame('反転結果を積み上げる入れ物'), {
      vars: vars(['n', original >>> 0], ['result', 0]),
    });

    // Show the key first 4 iterations and last 1 to keep trace compact but illustrative.
    // We'll run all 32 iterations but record representative steps (8-20 steps total).
    let shown = 0;
    for (let i = 0; i < 32; i++) {
      const bit = n & 1;
      const prevResult = result >>> 0;
      result = (((result << 1) | bit) >>> 0);
      n = n >>> 1;

      const shouldShow = i < 4 || i === 31 || (bit === 1 && shown < 10);
      if (shouldShow) {
        builder.push(3, `${i + 1} 回目: n の最下位ビット ${bit} を取り出す`, frame(`i = ${i}`), {
          vars: vars(['i', i], ['取り出したビット', bit, bit === 1 ? 'active' : 'muted']),
        });
        builder.push(4, `result を左シフトして ${bit} を足す: ${prevResult >>> 0} → ${result >>> 0}`, frame('反転結果に 1 ビット積む'), {
          vars: vars(['result', result >>> 0, 'active'], ['残りの n', n >>> 0]),
          detail: '最初に取り出した n の最下位ビットが、繰り返すほど result の上位へ移動する。',
        });
        shown++;
      }
    }

    const finalResult = result >>> 0;
    builder.push(7, `32 回終わったので反転結果 ${finalResult} を返す`, frame('すべてのビットを反転した'), {
      vars: vars(['答え', finalResult, 'done'], ['元の n', original >>> 0]),
      detail: `0b${(original >>> 0).toString(2).padStart(32, '0')} → 0b${finalResult.toString(2).padStart(32, '0')}`,
    });

    return builder.done(String(finalResult));
  },
  cases: [
    { label: '例 (43261596)', input: '43261596', expect: '964176192' },
    { label: '0', input: '0', expect: '0' },
    { label: '1', input: '1', expect: '2147483648' },
    { label: '4294967295 (全部1)', input: '4294967295', expect: '4294967295' },
  ],
  related: ['number-of-1-bits', 'reverse-integer'],
};
