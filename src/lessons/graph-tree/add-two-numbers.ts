import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { formatNumberList, InputError, parseNumberList } from '../../engine/parse';

interface Input {
  a: number[];
  b: number[];
}

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「リストA | リストB」の形式です（例: 2,4,3 | 5,6,4）。各リストは逆順の各桁。');
  }
  const a = parseNumberList(parts[0], { min: 1, max: 10, name: 'リストA' });
  const b = parseNumberList(parts[1], { min: 1, max: 10, name: 'リストB' });
  for (const [name, list] of [['リストA', a], ['リストB', b]] as const) {
    for (const v of list) {
      if (v < 0 || v > 9) throw new InputError(`${name} の各桁は 0〜9 にしてください（${v} が不正）。`);
    }
  }
  return { a, b };
}

function run(raw: string) {
  const { a, b } = parse(raw);
  const t = new TraceBuilder();
  const res: number[] = [];
  let i = 0;
  let j = 0;
  let carry = 0;

  const frame = (ia: number | null, ib: number | null, resArr: number[]) => {
    const aPtrs = ia !== null && ia < a.length ? [ptr(ia, 'i', 'active')] : [];
    const bPtrs = ib !== null && ib < b.length ? [ptr(ib, 'j', 'compare')] : [];
    return {
      arrays: [
        arr(a, { label: 'A（逆順の桁）', pointers: aPtrs }),
        arr(b, { label: 'B（逆順の桁）', pointers: bPtrs }),
        arr(resArr, { label: '結果（逆順）' }),
      ],
    };
  };

  t.push(5, '2つのリストは 1 の位から逆順に並んでいる。同じ桁位置を足し、繰り上がり carry を次へ渡す。', frame(0, 0, []), {
    vars: vars(['carry', 0, 'active']),
  });

  while (i < a.length || j < b.length || carry > 0) {
    const da = i < a.length ? a[i] : 0;
    const db = j < b.length ? b[j] : 0;
    const sum = da + db + carry;
    const digit = sum % 10;
    const nextCarry = Math.floor(sum / 10);
    res.push(digit);

    t.push(13, `i=${i < a.length ? i : '-'}, j=${j < b.length ? j : '-'}: ${da} + ${db} + carry(${carry}) = ${sum}。digit=${digit}, carry=${nextCarry}。`, frame(i < a.length ? i : null, j < b.length ? j : null, res.slice()), {
      vars: vars(['da', da], ['db', db], ['carry', carry], ['sum', sum, 'compare'], ['digit', digit, 'active'], ['nextCarry', nextCarry, nextCarry > 0 ? 'warn' : 'muted']),
      detail: nextCarry > 0 ? `10 以上なので ${nextCarry} を次の桁へ繰り上げる。` : '繰り上がりなし。',
    });

    carry = nextCarry;
    if (i < a.length) i++;
    if (j < b.length) j++;
  }

  const out = formatNumberList(res);
  t.push(22, `全桁処理完了。結果: [${out}]。`, frame(null, null, res), {
    vars: vars(['答え', out, 'done']),
  });

  return t.done(out);
}

const CODE_TS = `function addTwoNumbers(a: number[], b: number[]): number[] {
  const res: number[] = [];
  let i = 0;
  let j = 0;
  let carry = 0;

  // どちらかに桁が残るか、繰り上がりがある間続ける
  while (i < a.length || j < b.length || carry > 0) {
    const da = i < a.length ? a[i] : 0;
    const db = j < b.length ? b[j] : 0;
    const sum = da + db + carry;

    const digit = sum % 10;
    carry = Math.floor(sum / 10);
    res.push(digit);

    if (i < a.length) i++;
    if (j < b.length) j++;
  }

  return res;
}`;

const CODE_PY = `def add_two_numbers(a: list[int], b: list[int]) -> list[int]:
    res: list[int] = []
    i = 0
    j = 0
    carry = 0

    # どちらかに桁が残るか、繰り上がりがある間続ける
    while i < len(a) or j < len(b) or carry > 0:
        da = a[i] if i < len(a) else 0
        db = b[j] if j < len(b) else 0
        total = da + db + carry

        digit = total % 10
        carry = total // 10
        res.append(digit)

        if i < len(a):
            i += 1
        if j < len(b):
            j += 1

    return res`;

const CODE_GO = `func addTwoNumbers(a []int, b []int) []int {
	res := []int{}
	i, j, carry := 0, 0, 0

	// どちらかに桁が残るか、繰り上がりがある間続ける
	for i < len(a) || j < len(b) || carry > 0 {
		da, db := 0, 0
		if i < len(a) {
			da = a[i]
		}
		if j < len(b) {
			db = b[j]
		}
		sum := da + db + carry

		digit := sum % 10
		carry = sum / 10
		res = append(res, digit)

		if i < len(a) {
			i++
		}
		if j < len(b) {
			j++
		}
	}

	return res
}`;

export const addTwoNumbers: Lesson = {
  id: 'add-two-numbers',
  plate: 125,
  title: 'Add Two Numbers',
  pattern: '桁上がり',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '逆順の各桁を同時に走査し、sum%10 を結果に、sum/10 を carry として次の桁へ渡す。',
  tags: ['linked-list', 'math'],
  problem:
    '2 つの非負整数が、各桁を逆順に並べたリストとして与えられる。2 数の和を同じ形式（逆順の各桁リスト）で返せ。\n\n各要素は 1 桁（0〜9）。先頭に余分な 0 はない（数 0 自体を除く）。',
  inputSpec:
    '「リストA | リストB」の形式。各リストは 1 の位から逆順の桁をカンマ/空白区切りで並べる。例: 2,4,3 | 5,6,4（342 + 465 = 807 を表す）',
  outputSpec: '和を逆順の各桁リストとしてカンマ区切りで返す。',
  constraints: ['各リストの長さは 1〜10', '各要素は 0〜9', '数の先頭（逆順なので末尾要素）は 0 ではない（0 自体を除く）'],
  applicability: [
    '桁ごとの加算で繰り上がりを伝播する問題。',
    '長さの違う2つの列を同時に走査して合成したい。',
  ],
  counterexamples: [
    '桁が順方向（最上位が先頭）で与えられる場合は反転やスタックが必要になる。',
    '任意精度整数に変換できるなら単純だが、桁リストのまま処理する制約だとこの方法が素直。',
  ],
  insight:
    '筆算と同じ。1 の位から足し、合計が 10 以上なら 1 繰り上げる。リストが逆順なので走査方向と桁の下位→上位が一致し、先頭から1回なめるだけでよい。長さが違っても、足りない側を 0 とみなせば同じループで処理できる。',
  pitfalls: [
    '最後の繰り上がり（例: 5+5=10）を忘れる。carry > 0 の間もループを続ける。',
    '片方が短いときに範囲外アクセスしないよう 0 扱いにする。',
    'carry の更新タイミング（digit を push した後に更新）を混同しない。',
  ],
  complexity: { time: 'O(max(N,M))', space: 'O(max(N,M))', note: 'N,M は各リスト長。結果リスト分の領域が必要。' },
  bruteForce: {
    name: '整数に変換して足す',
    time: 'O(max(N,M))',
    space: 'O(max(N,M))',
    description: 'リストを数値に直して足し、戻す。言語の整数範囲を超えると壊れるため、桁ごと処理が安全。',
  },
  defaultInput: '2,4,3 | 5,6,4',
  presets: [
    { label: '基本 (342+465)', input: '2,4,3 | 5,6,4' },
    { label: '繰り上がり連鎖', input: '9,9,9 | 1' },
    { label: '長さ違い', input: '9,9 | 1' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '2,4,3 | 5,6,4', expect: '7, 0, 8' },
    { label: '繰り上がり連鎖', input: '9,9,9 | 1', expect: '0, 0, 0, 1' },
    { label: '長さ違い', input: '9,9 | 1', expect: '0, 0, 1' },
    { label: 'ゼロ', input: '0 | 0', expect: '0' },
  ],
  related: ['remove-nth-node-from-end-of-list'],
};
