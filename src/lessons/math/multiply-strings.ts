import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';

const CODE_TS = `function multiply(num1: string, num2: string): string {
  if (num1 === '0' || num2 === '0') return '0';
  const m = num1.length;
  const n = num2.length;
  const res = new Array(m + n).fill(0);
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      const mul = Number(num1[i]) * Number(num2[j]);
      const p1 = i + j;
      const p2 = i + j + 1;
      const sum = mul + res[p2];
      res[p2] = sum % 10;
      res[p1] += Math.floor(sum / 10);
    }
  }
  let start = 0;
  while (start < res.length && res[start] === 0) start++;
  return res.slice(start).join('');
}`;

const CODE_PYTHON = `def multiply(num1: str, num2: str) -> str:
    if num1 == "0" or num2 == "0":
        return "0"
    m, n = len(num1), len(num2)
    res = [0] * (m + n)
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            mul = int(num1[i]) * int(num2[j])
            p1 = i + j
            p2 = i + j + 1
            total = mul + res[p2]
            res[p2] = total % 10
            res[p1] += total // 10
    start = 0
    while start < len(res) and res[start] == 0:
        start += 1
    return "".join(map(str, res[start:]))`;

const CODE_GO = `func multiply(num1 string, num2 string) string {
	if num1 == "0" || num2 == "0" {
		return "0"
	}
	m, n := len(num1), len(num2)
	res := make([]int, m+n)
	for i := m - 1; i >= 0; i-- {
		for j := n - 1; j >= 0; j-- {
			mul := int(num1[i]-'0') * int(num2[j]-'0')
			p1 := i + j
			p2 := i + j + 1
			sum := mul + res[p2]
			res[p2] = sum % 10
			res[p1] += sum / 10
		}
	}
	start := 0
	for start < len(res) && res[start] == 0 {
		start++
	}
	b := make([]byte, 0, len(res)-start)
	for k := start; k < len(res); k++ {
		b = append(b, byte(res[k]+'0'))
	}
	return string(b)
}`;

function parse(raw: string): { num1: string; num2: string } {
  const text = raw.trim();
  const parts = text.includes('\n')
    ? text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    : text.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length !== 2) {
    throw new InputError('2 つの非負整数を 2 行、またはカンマ区切りで入力してください（例: 123, 456）。');
  }
  const [num1, num2] = parts;
  if (!/^\d+$/.test(num1) || !/^\d+$/.test(num2)) {
    throw new InputError('各値は 0 以上の整数（数字のみ）で入力してください。');
  }
  if (num1.length > 4 || num2.length > 4) {
    throw new InputError('図で追えるように、各数は 4 桁以下にしてください。');
  }
  if ((num1.length > 1 && num1.startsWith('0')) || (num2.length > 1 && num2.startsWith('0'))) {
    throw new InputError('先頭の不要な 0 は付けないでください（0 自体は可）。');
  }
  return { num1, num2 };
}


export const multiplyStringsLesson: Lesson = {
  id: 'multiply-strings',
  plate: 182,
  title: 'Multiply Strings',
  pattern: '筆算（桁ごとの掛け算）',
  category: 'math',
  difficulty: 'intermediate',
  summary:
    '2 つの非負整数を文字列として受け取り、筆算と同じく桁ごとに掛けて位置に足し込む。BigInt に頼らず桁配列で積を作る。',
  tags: ['string', 'math', 'simulation'],
  problem:
    '非負整数を表す 2 つの文字列 num1, num2 が与えられる。2 数の積を文字列として返せ。入力を整数型に直接変換して計算してはならない（言語組み込みの BigInteger も使わない想定）。',
  inputSpec: '2 つの非負整数を 2 行、またはカンマ区切り 1 行で入力する（例: "123, 456" または 1 行目 "123"・2 行目 "456"）。',
  outputSpec: '積を 10 進文字列で返す。',
  constraints: ['0 <= num1.length, num2.length <= 200（可視化入力は各 4 桁まで）', 'num1 と num2 は数字のみ', '先頭の不要な 0 はない（"0" 自体を除く）'],
  applicability: [
    '大きな整数を文字列のまま扱い、桁ごとの演算で結果を組み立てたいとき。',
    '筆算の位置合わせ（i+j, i+j+1）を配列インデックスに写像できるとき。',
  ],
  counterexamples: [
    '言語の任意精度整数が使えて制約も小さいなら、直接掛けた方が単純。',
    '負数や小数を扱う場合は符号・小数点の処理が別途必要。',
  ],
  insight:
    'num1[i] と num2[j] の積は結果の i+j（繰り上がり先）と i+j+1（一の位側）に影響する。長さ m+n の配列を 0 で初期化し、下位桁から足し込めば繰り上がりを自然に処理できる。',
  pitfalls: [
    'p2 = i+j+1 に既存の繰り上がりが入っているので、mul だけでなく sum = mul + res[p2] を使う。',
    'どちらかが "0" のときは "0" を返す（"000" のような先頭ゼロを避ける）。',
    '最終結果の先頭ゼロを取り除くが、全部 0 なら "0" を残す。',
  ],
  complexity: { time: 'O(mn)', space: 'O(m+n)', note: 'm,n は各文字列の長さ。各桁ペアを 1 回ずつ掛ける。' },
  defaultInput: '123, 45',
  presets: [
    { label: '基本', input: '123, 45' },
    { label: '繰り上がり多め', input: '99, 99' },
    { label: 'ゼロを含む', input: '9133, 0' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { num1, num2 } = parse(raw);
    const t = new TraceBuilder();
    const m = num1.length;
    const n = num2.length;

    t.push(2, `num1="${num1}", num2="${num2}"。どちらかが "0" なら "0" を返す。`, {
      arrays: [
        arr(num1.split(''), { label: 'num1（桁）', indexBase: 0 }),
        arr(num2.split(''), { label: 'num2（桁）', indexBase: 0 }),
      ],
    }, {
      vars: vars(['m', m], ['n', n]),
    });

    if (num1 === '0' || num2 === '0') {
      t.push(2, '0 が含まれるので積は "0"。', {
        arrays: [arr(['0'], { label: 'result' })],
      }, {
        vars: vars(['結果', '0', 'done']),
      });
      return t.done('0');
    }

    const res = new Array(m + n).fill(0);
    t.push(6, `長さ ${m + n} の結果配列 res を 0 で初期化する。`, {
      arrays: [arr(res.slice(), { label: 'res', indexBase: 0 })],
    }, {
      vars: vars(['res.length', m + n]),
    });

    // Trace a few representative steps to stay within 8-20.
    let stepCount = 0;
    let lastShownI = -1;
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        const mul = Number(num1[i]) * Number(num2[j]);
        const p1 = i + j;
        const p2 = i + j + 1;
        const sum = mul + res[p2];
        const beforeP2 = res[p2];
        const beforeP1 = res[p1];
        res[p2] = sum % 10;
        res[p1] += Math.floor(sum / 10);
        stepCount++;
        const shouldShow = stepCount <= 3 || stepCount === m * n || i !== lastShownI && j === n - 1;
        if (shouldShow) {
          t.push(9, `num1[${i}]='${num1[i]}' × num2[${j}]='${num2[j]}' = ${mul}。sum = ${mul} + res[${p2}](${beforeP2}) = ${sum}。`, {
            arrays: [
              arr(num1.split(''), { label: 'num1', pointers: [{ index: i, label: 'i', tone: 'active' }], marks: [{ index: i, tone: 'active' }], indexBase: 0 }),
              arr(num2.split(''), { label: 'num2', pointers: [{ index: j, label: 'j', tone: 'active' }], marks: [{ index: j, tone: 'active' }], indexBase: 0 }),
              arr(res.slice(), { label: 'res', pointers: [{ index: p1, label: 'p1', tone: 'compare' }, { index: p2, label: 'p2', tone: 'compare' }], marks: [{ index: p1, tone: 'compare' }, { index: p2, tone: 'compare' }], indexBase: 0 }),
            ],
          }, {
            vars: vars(['i', i], ['j', j], ['mul', mul], ['p1', p1], ['p2', p2], ['sum', sum]),
            detail: `res[${p2}] = ${sum % 10}, res[${p1}] = ${beforeP1} + ${Math.floor(sum / 10)} = ${res[p1]}`,
          });
          lastShownI = i;
        }
      }
    }

    t.push(16, '全ての桁ペアの掛け算と繰り上がり反映が終わった。', {
      arrays: [arr(res.slice(), { label: 'res（完成）', indexBase: 0 })],
    }, {
      vars: vars(['掛け算回数', stepCount]),
    });

    let start = 0;
    while (start < res.length && res[start] === 0) start++;
    const ans = res.slice(start).join('');

    t.push(19, `先頭の 0 を飛ばして文字列にする。結果は "${ans}"。`, {
      arrays: [arr(res.slice(), { label: 'res', marks: start < res.length ? [{ index: start, tone: 'done' }] : [], indexBase: 0 })],
    }, {
      vars: vars(['start', start], ['結果', ans, 'done']),
    });

    return t.done(ans);
  },
  cases: [
    { label: '基本', input: '123, 456', expect: '56088' },
    { label: '小さい数', input: '2, 3', expect: '6' },
    { label: 'ゼロを含む', input: '9133, 0', expect: '0' },
    { label: '繰り上がり', input: '99, 99', expect: '9801' },
  ],
  related: ['fast-power', 'gcd-euclid'],
};
