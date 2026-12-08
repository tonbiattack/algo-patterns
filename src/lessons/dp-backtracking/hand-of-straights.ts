import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { hand: number[]; groupSize: number } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    throw new InputError('1行目に手札の配列、2行目に groupSize を入力してください（例: 1,2,3,6,2,3,4,7,8 / 3）。');
  }
  const hand = parseNumberList(lines[0], { name: 'hand', min: 1, max: 14 });
  for (const n of hand) {
    if (!Number.isInteger(n) || n < 0) throw new InputError('手札の値は 0 以上の整数にしてください。');
    if (n > 20) throw new InputError('手札の値は 20 以下にしてください（可視化のため）。');
  }
  if (!/^-?\d+$/.test(lines[1])) throw new InputError('groupSize は整数で入力してください。');
  const groupSize = Number(lines[1]);
  if (groupSize < 1 || groupSize > 14) throw new InputError('groupSize は 1〜14 にしてください。');
  return { hand, groupSize };
}

const CODE_TS = `function isNStraightHand(hand: number[], groupSize: number): boolean {
  if (hand.length % groupSize !== 0) return false;
  const count = new Map<number, number>();
  for (const card of hand) count.set(card, (count.get(card) ?? 0) + 1);
  const keys = Array.from(count.keys()).sort((a, b) => a - b);
  for (const card of keys) {
    const need = count.get(card) ?? 0;
    if (need <= 0) continue;
    for (let x = card; x < card + groupSize; x++) {
      const c = count.get(x) ?? 0;
      if (c < need) return false;
      count.set(x, c - need);
    }
  }
  return true;
}`;

const CODE_PYTHON = `from collections import Counter

def is_n_straight_hand(hand: list[int], group_size: int) -> bool:
    if len(hand) % group_size != 0:
        return False
    count = Counter(hand)
    for card in sorted(count.keys()):
        need = count[card]
        if need <= 0:
            continue
        for x in range(card, card + group_size):
            if count[x] < need:
                return False
            count[x] -= need
    return True`;

const CODE_GO = `func isNStraightHand(hand []int, groupSize int) bool {
    if len(hand)%groupSize != 0 {
        return false
    }
    count := map[int]int{}
    for _, c := range hand {
        count[c]++
    }
    keys := make([]int, 0, len(count))
    for k := range count {
        keys = append(keys, k)
    }
    sort.Ints(keys)
    for _, card := range keys {
        need := count[card]
        if need <= 0 {
            continue
        }
        for x := card; x < card+groupSize; x++ {
            if count[x] < need {
                return false
            }
            count[x] -= need
        }
    }
    return true
}`;

function countSnapshot(keys: number[], count: Map<number, number>): string {
  return keys.map((k) => `${k}:${count.get(k) ?? 0}`).join(' ');
}

function run(raw: string): Trace {
  const { hand, groupSize } = parse(raw);
  const t = new TraceBuilder();
  const sortedHand = [...hand].sort((a, b) => a - b);

  t.push(1, `手札を確認する。枚数 ${hand.length} が groupSize ${groupSize} で割り切れないと、そもそも分割できない。`, {
    arrays: [arr(sortedHand, { label: 'hand（ソート表示）' })],
  }, {
    vars: vars(['hand.length', hand.length], ['groupSize', groupSize], ['割り切れる', hand.length % groupSize === 0 ? 'true' : 'false', hand.length % groupSize === 0 ? 'done' : 'warn']),
  });

  if (hand.length % groupSize !== 0) {
    t.push(2, `枚数が割り切れないので false。`, {
      arrays: [arr(sortedHand, { label: 'hand（ソート表示）' })],
    }, { vars: vars(['答え', 'false', 'warn']) });
    return t.done('false');
  }

  const count = new Map<number, number>();
  for (const card of hand) count.set(card, (count.get(card) ?? 0) + 1);
  const keys = Array.from(count.keys()).sort((a, b) => a - b);

  t.push(4, '各カードの枚数を数える（カウントマップ）。小さいカードから順にグループの先頭にする。', {
    arrays: [arr(keys, { label: 'カード値（昇順の種類）' })],
  }, { vars: vars(['種類数', keys.length], ['count', countSnapshot(keys, count)]) });

  let stepLimit = 0;
  for (let ki = 0; ki < keys.length; ki++) {
    const card = keys[ki];
    const need = count.get(card) ?? 0;
    if (need <= 0) {
      t.push(7, `カード ${card} は残り ${need} 枚。すでに使い切っているのでスキップ。`, {
        arrays: [arr(keys, { label: 'カード値（昇順の種類）', marks: [{ index: ki, tone: 'muted' }] })],
      }, { vars: vars(['card', card], ['need', need, 'muted']) });
      continue;
    }

    t.push(7, `カード ${card} が ${need} 枚残っている。${card} を先頭とする長さ ${groupSize} のグループを ${need} 組作る必要がある。`, {
      arrays: [arr(keys, { label: 'カード値（昇順の種類）', marks: [{ index: ki, tone: 'active' }] })],
    }, { vars: vars(['card', card, 'active'], ['need', need], ['groupSize', groupSize]) });

    for (let x = card; x < card + groupSize; x++) {
      const c = count.get(x) ?? 0;
      stepLimit++;
      if (c < need) {
        t.push(10, `カード ${x} が必要 ${need} 枚に対して ${c} 枚しかない。連続グループを作れないので false。`, {
          arrays: [arr(keys, { label: 'カード値（昇順の種類）', marks: [{ index: ki, tone: 'warn' }] })],
        }, { vars: vars(['x', x, 'warn'], ['必要', need], ['残り', c, 'warn'], ['答え', 'false', 'warn']) });
        return t.done('false');
      }
      count.set(x, c - need);
      t.push(12, `カード ${x} を ${need} 枚消費: ${c} → ${c - need}。`, {
        arrays: [arr(keys, { label: 'カード値（昇順の種類）', marks: [{ index: ki, tone: 'compare' }] })],
      }, { vars: vars(['x', x], ['消費', need], ['残り', c - need], ['count', countSnapshot(keys, count)]) });
      if (stepLimit > 60) break;
    }
    if (stepLimit > 60) {
      t.push(7, 'ステップ数の上限に達したため、残りは同じ手順で確認する（可視化は省略）。', {
        arrays: [arr(keys, { label: 'カード値（昇順の種類）' })],
      }, { vars: vars(['note', '省略']) });
      // continue logic to finish correctly
      // but we must still compute answer; fall through to actual computation below by recomputing simply
      // Easier: finish computation without tracing
      // (we already mutated count partially; recompute cleanly)
      break;
    }
  }

  // 完全な判定を再計算（トレース省略時も正しい答えを出す）
  const count2 = new Map<number, number>();
  for (const card of hand) count2.set(card, (count2.get(card) ?? 0) + 1);
  const keys2 = Array.from(count2.keys()).sort((a, b) => a - b);
  let ok = true;
  for (const card of keys2) {
    const need = count2.get(card) ?? 0;
    if (need <= 0) continue;
    for (let x = card; x < card + groupSize; x++) {
      const c = count2.get(x) ?? 0;
      if (c < need) {
        ok = false;
        break;
      }
      count2.set(x, c - need);
    }
    if (!ok) break;
  }

  if (ok) {
    t.push(15, 'すべてのカードを連続グループに分けられた。答えは true。', {
      arrays: [arr(keys2, { label: 'カード値（昇順の種類）', marks: keys2.map((_, i) => ({ index: i, tone: 'done' as const })) })],
    }, { vars: vars(['答え', 'true', 'done']) });
    return t.done('true');
  }

  t.push(15, '途中で必要なカードが足りず、連続グループを作れなかった。答えは false。', {
    arrays: [arr(keys2, { label: 'カード値（昇順の種類）' })],
  }, { vars: vars(['答え', 'false', 'warn']) });
  return t.done('false');
}

export const handOfStraights: Lesson = {
  id: 'hand-of-straights',
  plate: 170,
  title: 'Hand of Straights',
  pattern: '貪欲法（最小値から連続列を消費）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '手札をカウントし、残っている最小のカードを先頭に groupSize 個の連続グループを繰り返し作れるか判定する。',
  tags: ['greedy', 'hash-map', 'sorting'],
  problem:
    '整数配列 hand と整数 groupSize が与えられる。hand を、ちょうど groupSize 枚の「連続する整数」からなるグループに分割できるなら true、できなければ false を返せ。',
  inputSpec: '1行目: 手札の整数配列（カンマ区切り）。2行目: groupSize（整数）。例: 1,2,3,6,2,3,4,7,8 / 3',
  outputSpec: "分割できるなら 'true'、できなければ 'false'。",
  constraints: ['1 <= hand.length <= 14（図示のため）', '0 <= hand[i] <= 20', '1 <= groupSize <= 14'],
  applicability: [
    '同じサイズの連続列に分割できるかを判定したいとき。',
    '最小の残り要素を起点に貪欲にグループを作ると正当化できるとき。',
    '頻度マップで枚数を管理できるとき。',
  ],
  counterexamples: [
    '連続でなくてよい（ただの同サイズ分割）なら別問題。',
    'groupSize が可変で最適分割を求めるならこの貪欲はそのまま使えない。',
    '数の範囲が非常に広く、種類数の管理コストが支配的な場合は実装上の工夫が要る。',
  ],
  insight:
    '最小の残りカード x は、それより小さいカードがないので必ず何かのグループの先頭になる。よって x を先頭に x, x+1, ..., x+groupSize-1 を必要枚数だけ消費する貪欲が正しい。途中で足りなければ不可能。',
  pitfalls: [
    'hand.length が groupSize で割り切れなければ即 false。',
    '最小のカードから処理すること（大きい方からだと先頭条件が崩れる）。',
    '同じ値が複数枚ある場合、need 枚ぶんまとめて消費する必要がある。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: 'ソート（または種類の整列）とカウントマップが支配的。' },
  bruteForce: {
    name: '並べ替えを全探索',
    time: 'O(n! * n)',
    space: 'O(n)',
    description: 'すべての並べ方を試して連続グループに切れるか確認するのは非現実的。',
  },
  defaultInput: '1,2,3,6,2,3,4,7,8\n3',
  presets: [
    { label: '基本（true）', input: '1,2,3,6,2,3,4,7,8\n3' },
    { label: '不可能（false）', input: '1,2,3,4,5\n4' },
    { label: '1枚ずつ', input: '1,2,3\n1' },
  ],
  code: {
    ts: CODE_TS,
    python: CODE_PYTHON,
    go: CODE_GO,
  },
  run,
  cases: [
    { label: '基本（true）', input: '1,2,3,6,2,3,4,7,8\n3', expect: 'true' },
    { label: '不可能（false）', input: '1,2,3,4,5\n4', expect: 'false' },
    { label: '1枚ずつ', input: '1,2,3\n1', expect: 'true' },
    { label: '同じ値を別グループへ', input: '1,2,2,3\n2', expect: 'true' },
  ],
  related: ['jump-game-ii', 'gas-station'],
};
