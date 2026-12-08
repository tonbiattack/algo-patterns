import type { Lesson } from '../../engine/lesson';
import { TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { triplets: [number, number, number][]; target: [number, number, number] } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    throw new InputError('1行目に三つ組をセミコロン区切り、2行目に target を入力してください（例: 2,5,3;1,8,4;1,7,5 / 2,7,5）。');
  }
  const tripletTokens = lines[0].split(';').map((s) => s.trim()).filter((s) => s.length > 0);
  if (tripletTokens.length < 1) throw new InputError('三つ組を1つ以上入力してください。');
  if (tripletTokens.length > 8) throw new InputError('三つ組は 8 個までにしてください（可視化のため）。');
  const triplets: [number, number, number][] = tripletTokens.map((tok, idx) => {
    const nums = parseNumberList(tok, { name: `triplets[${idx}]`, min: 3, max: 3 });
    for (const n of nums) {
      if (!Number.isInteger(n) || n < 0) throw new InputError(`triplets[${idx}] の値は 0 以上の整数にしてください。`);
      if (n > 20) throw new InputError(`triplets[${idx}] の値は 20 以下にしてください（可視化のため）。`);
    }
    return [nums[0], nums[1], nums[2]];
  });

  const tnums = parseNumberList(lines[1], { name: 'target', min: 3, max: 3 });
  for (const n of tnums) {
    if (!Number.isInteger(n) || n < 0) throw new InputError('target の値は 0 以上の整数にしてください。');
    if (n > 20) throw new InputError('target の値は 20 以下にしてください（可視化のため）。');
  }
  const target: [number, number, number] = [tnums[0], tnums[1], tnums[2]];
  return { triplets, target };
}

const CODE_TS = `function mergeTriplets(triplets: number[][], target: number[]): boolean {
  const matched = [false, false, false];
  for (const t of triplets) {
    if (t[0] > target[0] || t[1] > target[1] || t[2] > target[2]) {
      continue;
    }
    if (t[0] === target[0]) matched[0] = true;
    if (t[1] === target[1]) matched[1] = true;
    if (t[2] === target[2]) matched[2] = true;
  }
  return matched[0] && matched[1] && matched[2];
}`;

const CODE_PYTHON = `def merge_triplets(triplets: list[list[int]], target: list[int]) -> bool:
    matched = [False, False, False]
    for t in triplets:
        if t[0] > target[0] or t[1] > target[1] or t[2] > target[2]:
            continue
        if t[0] == target[0]:
            matched[0] = True
        if t[1] == target[1]:
            matched[1] = True
        if t[2] == target[2]:
            matched[2] = True
    return matched[0] and matched[1] and matched[2]`;

const CODE_GO = `func mergeTriplets(triplets [][]int, target []int) bool {
    matched := [3]bool{false, false, false}
    for _, t := range triplets {
        if t[0] > target[0] || t[1] > target[1] || t[2] > target[2] {
            continue
        }
        if t[0] == target[0] { matched[0] = true }
        if t[1] == target[1] { matched[1] = true }
        if t[2] == target[2] { matched[2] = true }
    }
    return matched[0] && matched[1] && matched[2]
}`;

function fmtTriplet(t: [number, number, number] | number[]): string {
  return `[${t[0]}, ${t[1]}, ${t[2]}]`;
}

function run(raw: string): Trace {
  const { triplets, target } = parse(raw);
  const t = new TraceBuilder();
  const matched = [false, false, false];

  t.push(2, `target = ${fmtTriplet(target)}。各位置を一致させられるかを調べる。matched=[false,false,false] から開始。`, {}, {
    vars: vars(['target', fmtTriplet(target)], ['matched', '[F,F,F]']),
    detail: `triplets: ${triplets.map(fmtTriplet).join(', ')}`,
  });

  for (let i = 0; i < triplets.length; i++) {
    const tri = triplets[i];
    const over = tri[0] > target[0] || tri[1] > target[1] || tri[2] > target[2];
    if (over) {
      t.push(5, `triplet ${fmtTriplet(tri)} はどこかが target を超える（${tri[0]}>${target[0]} or ${tri[1]}>${target[1]} or ${tri[2]}>${target[2]}）。使うと target を超えて壊れるので捨てる。`, {}, {
        vars: vars(['i', i], ['triplet', fmtTriplet(tri), 'warn'], ['判定', '使えない', 'warn']),
      });
      continue;
    }

    t.push(5, `triplet ${fmtTriplet(tri)} は全要素が target 以下。採用候補として使える。`, {}, {
      vars: vars(['i', i], ['triplet', fmtTriplet(tri), 'active'], ['判定', '使える', 'active']),
    });

    const before = [...matched] as [boolean, boolean, boolean];
    if (tri[0] === target[0]) matched[0] = true;
    if (tri[1] === target[1]) matched[1] = true;
    if (tri[2] === target[2]) matched[2] = true;

    const changed = matched.some((m, idx) => m !== before[idx]);
    t.push(8, `target と一致する位置をマークする: [${before.map((b) => (b ? 'T' : 'F')).join(',')}] → [${matched.map((b) => (b ? 'T' : 'F')).join(',')}]${changed ? '（進展あり）' : '（変化なし）'}。`, {}, {
      vars: vars(
        ['triplet', fmtTriplet(tri)],
        ['pos0', matched[0] ? 'T' : 'F', matched[0] ? 'done' : 'muted'],
        ['pos1', matched[1] ? 'T' : 'F', matched[1] ? 'done' : 'muted'],
        ['pos2', matched[2] ? 'T' : 'F', matched[2] ? 'done' : 'muted'],
      ),
    });

    if (matched[0] && matched[1] && matched[2]) {
      t.push(12, '3 つの位置すべてが一致した。target を作れるので true。', {}, {
        vars: vars(['答え', 'true', 'done']),
      });
      return t.done('true');
    }
  }

  const ok = matched[0] && matched[1] && matched[2];
  if (ok) {
    t.push(12, '3 つの位置すべてが一致した。答えは true。', {}, {
      vars: vars(['matched', `[${matched.map((b) => (b ? 'T' : 'F')).join(',')}]`], ['答え', 'true', 'done']),
    });
    return t.done('true');
  }

  const missing: string[] = [];
  if (!matched[0]) missing.push(`pos0=${target[0]}`);
  if (!matched[1]) missing.push(`pos1=${target[1]}`);
  if (!matched[2]) missing.push(`pos2=${target[2]}`);
  t.push(12, `一致しなかった位置が残った（${missing.join(', ')}）。target は作れないので false。`, {}, {
    vars: vars(['matched', `[${matched.map((b) => (b ? 'T' : 'F')).join(',')}]`], ['不足', missing.join(' '), 'warn'], ['答え', 'false', 'warn']),
  });
  return t.done('false');
}

export const mergeTripletsToFormTargetTriplet: Lesson = {
  id: 'merge-triplets-to-form-target-triplet',
  plate: 171,
  title: 'Merge Triplets to Form Target Triplet',
  pattern: '貪欲法（有効な三つ組だけ採用）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: 'target を超える要素を含む三つ組は捨て、残りの三つ組で target の各位置をちょうど一致させられるか調べる。',
  tags: ['greedy', 'array'],
  problem:
    '三つ組の配列 triplets と target 三つ組が与えられる。ある三つ組を選んで各位置の最大値を取る操作（マージ）を繰り返して target をちょうど作れるなら true、作れなければ false を返せ。',
  inputSpec: '1行目: 三つ組をセミコロン区切り（各三つ組はカンマ区切りの3整数）。2行目: target 三つ組。例: 2,5,3;1,8,4;1,7,5 / 2,7,5',
  outputSpec: "作れるなら 'true'、作れなければ 'false'。",
  constraints: ['1 <= triplets.length <= 8（図示のため）', 'triplets[i].length == 3', '0 <= 値 <= 20'],
  applicability: [
    '「最大値を取る」マージで目標に一致させられるかを判定したいとき。',
    '目標を超える要素を持つ候補を即座に除外できるとき。',
    '各位置を独立に「一致可能か」で見られるとき。',
  ],
  counterexamples: [
    'マージが最大値ではなく和や別演算なら、この性質は使えない。',
    '目標に「ちょうど」でなく「以上」など条件が変わると判定が変わる。',
    '4要素以上でも同様に考えられるが、本問題は三つ組に固定。',
  ],
  insight:
    'マージは各位置の max を取るだけなので、どこか1つでも target を超える三つ組は絶対に使えない（超過を消せない）。逆に、全要素が target 以下の三つ組だけを集めれば、マージしても target を超えない。あとはその有効な三つ組の中で、位置0/1/2 それぞれ target とちょうど一致するものが1つずつ存在すればよい。',
  pitfalls: [
    '「target 以下」と「どこかが一致」は両方必要。全部小さいだけの三つ組ばかりでは target に届かない。',
    '1つの三つ組が複数位置を同時に満たしてよい（別々の三つ組である必要はない）。',
    'target を超える三つ組を混ぜると最大値が壊れるので必ず除外する。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '三つ組を1回走査するだけ。' },
  bruteForce: {
    name: '部分集合を全探索してマージ',
    time: 'O(2^n * n)',
    space: 'O(n)',
    description: '使う三つ組の組合せをすべて試して max マージ結果が target か確認する。',
  },
  defaultInput: '2,5,3;1,8,4;1,7,5\n2,7,5',
  presets: [
    { label: '基本（true）', input: '2,5,3;1,8,4;1,7,5\n2,7,5' },
    { label: '不可能（false）', input: '2,5,3;2,3,4;1,2,5;5,2,3\n5,5,5' },
    { label: '単一で一致', input: '1,1,1\n1,1,1' },
  ],
  code: {
    ts: CODE_TS,
    python: CODE_PYTHON,
    go: CODE_GO,
  },
  run,
  cases: [
    { label: '基本（true）', input: '2,5,3;1,8,4;1,7,5\n2,7,5', expect: 'true' },
    { label: '全部を統合して一致', input: '2,5,3;2,3,4;1,2,5;5,2,3\n5,5,5', expect: 'true' },
    { label: '単一で一致', input: '1,1,1\n1,1,1', expect: 'true' },
    { label: '超過で使えない', input: '3,3,3\n2,2,2', expect: 'false' },
  ],
  related: ['jump-game-ii', 'gas-station'],
};
