import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';

const CODE_TS = `function maxIndependentSetTree(values: number[]): number {
  const memo = new Map<string, number>();
  function dfs(i: number, canTake: boolean): number {
    if (i >= values.length || values[i] === -1) return 0;
    const key = i + ':' + (canTake ? 1 : 0);
    if (memo.has(key)) return memo.get(key) as number;
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    const skip = dfs(left, true) + dfs(right, true);
    let take = -Infinity;
    if (canTake) take = values[i] + dfs(left, false) + dfs(right, false);
    const ans = Math.max(skip, take);
    memo.set(key, ans);
    return ans;
  }
  return dfs(0, true);
}

maxIndependentSetTree([3, 2, 3, -1, 3, -1, 1]);`;

const CODE_PYTHON = `def max_independent_set_tree(values):
    memo = {}

    def dfs(i, can_take):
        if i >= len(values) or values[i] == -1:
            return 0
        key = (i, can_take)
        if key in memo:
            return memo[key]
        left = 2 * i + 1
        right = 2 * i + 2
        skip = dfs(left, True) + dfs(right, True)
        take = float('-inf')
        if can_take:
            take = values[i] + dfs(left, False) + dfs(right, False)
        ans = max(skip, take)
        memo[key] = ans
        return ans

    return dfs(0, True)


max_independent_set_tree([3, 2, 3, -1, 3, -1, 1])`;

const CODE_GO = `func maxIndependentSetTree(values []int) int {
  memo := map[[2]int]int{}
  var dfs func(i int, canTake bool) int
  dfs = func(i int, canTake bool) int {
    if i >= len(values) || values[i] == -1 {
      return 0
    }
    key := [2]int{i, 0}
    if canTake {
      key[1] = 1
    }
    if v, ok := memo[key]; ok {
      return v
    }
    left := 2*i + 1
    right := 2*i + 2
    skip := dfs(left, true) + dfs(right, true)
    take := -1 << 30
    if canTake {
      take = values[i] + dfs(left, false) + dfs(right, false)
    }
    ans := skip
    if take > ans {
      ans = take
    }
    memo[key] = ans
    return ans
  }
  return dfs(0, true)
}

// 使用例: maxIndependentSetTree([]int{3, 2, 3, -1, 3, -1, 1}) は 7 を返す`;

function parse(raw: string): (number | null)[] {
  const parts = raw
    .replace(/^\[/, '')
    .replace(/\]$/, '')
    .split(/[\s,]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) throw new InputError('木が空です（例: 3, 2, 3, null, 3, null, 1）。');
  if (parts.length > 15) throw new InputError('図で追えるように、ノード数は 15 個までにしてください。');
  const values = parts.map((part) => {
    if (/^(null|none|nil|×|-)$/i.test(part)) return null;
    if (!/^-?\d+$/.test(part)) throw new InputError(`「${part}」は整数または null ではありません。`);
    const v = Number(part);
    if (v < 0 || v > 20) throw new InputError('各ノード値は 0〜20 の整数にしてください。');
    return v;
  });
  if (values[0] === null) throw new InputError('根（先頭）は null にできません。');
  return values;
}

function toCodeValues(values: (number | null)[]): number[] {
  return values.map((v) => (v === null ? -1 : v));
}

export const treeDpMis: Lesson = {
  id: 'tree-dp-mis',
  plate: 82,
  title: '木の最大独立集合',
  pattern: '木 DP',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary: '親子で隣接しないように頂点を選び、重み合計の最大値を木 DP で求める。',
  tags: ['木 DP', 'DFS', '最大独立集合'],
  problem:
    '二分木の各ノードに重みがある。辺で直接つながる親子を同時に選んではいけないとき、選んだノードの重み合計を最大にせよ。木はレベル順配列（null は空）で与えられる。',
  inputSpec: 'レベル順配列（1〜15 ノード、各値 0〜20、空は null）',
  outputSpec: '選べる重み合計の最大値',
  constraints: ['ノード数は 1〜15', '各重みは 0〜20', '親子を同時に選べない'],
  applicability: [
    '木構造で、隣接制約が親子に閉じている',
    'ノードを選ぶ/選ばないの 2 状態で部分木の答えが決まる',
  ],
  counterexamples: [
    '一般グラフの最大独立集合は NP 困難で、この木 DP は使えない',
    '制約が「親子だけでなく祖父母まで」などに広がると状態定義を変える必要がある',
  ],
  insight:
    '各ノードで「選ぶなら子は選べない」「選ばないなら子は選んでも選ばなくてもよい」という局所制約だけが効く。部分木ごとの最良値を返す DFS で全体が決まる。',
  pitfalls: [
    '親を選んだとき子を選んでしまうと制約違反になる',
    '同じ (ノード, canTake) を何度も計算しないようメモ化する',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各ノードの状態は高々 2 通り。' },
  bruteForce: {
    name: '全頂点集合を列挙して制約確認',
    time: 'O(2^n · n)',
    space: 'O(n)',
    description: '選ぶ/選ばないの全組合せを試し、親子衝突がないものの最大重みを取る。',
  },
  defaultInput: '3, 2, 3, null, 3, null, 1',
  presets: [
    { label: '基本', input: '3, 2, 3, null, 3, null, 1' },
    { label: '一直線', input: '3, 4, null, 5' },
    { label: '根だけ', input: '9' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const values = parse(raw);
    const t = new TraceBuilder();
    const memo = new Map<string, number>();

    const frame = (note: string, tones: Record<string, 'active' | 'compare' | 'done' | 'muted' | 'warn'> = {}, badges: Record<string, string> = {}) => ({
      tree: buildTree(values, { label: '二分木（値）', tones, badges, width: 560, height: 280 }),
      caption: note,
    });

    function dfs(i: number, canTake: boolean): number {
      if (i >= values.length || values[i] === null) return 0;
      const key = `${i}:${canTake ? 1 : 0}`;
      if (memo.has(key)) return memo.get(key) as number;

      const left = 2 * i + 1;
      const right = 2 * i + 2;
      const tones: Record<string, 'active' | 'compare' | 'done' | 'muted' | 'warn'> = {};
      tones[`n${i}`] = 'active';
      t.push(4, `ノード ${i}（値 ${values[i]}）を調べる。canTake=${canTake}。`, frame(`dfs(${i}, ${canTake})`, tones, { [`n${i}`]: String(values[i]) }), {
        vars: vars(['i', i], ['value', values[i] as number], ['canTake', canTake ? 1 : 0]),
      });

      const skip = dfs(left, true) + dfs(right, true);
      t.push(9, `ノード ${i} を選ばない場合の合計は ${skip}。`, frame(`skip(${i}) = ${skip}`, { [`n${i}`]: 'compare' }, { [`n${i}`]: String(values[i]) }), {
        vars: vars(['skip', skip, 'compare']),
      });

      let take = Number.NEGATIVE_INFINITY;
      if (canTake) {
        take = (values[i] as number) + dfs(left, false) + dfs(right, false);
        t.push(12, `ノード ${i} を選ぶ場合は ${values[i]} + 子の(選べない) = ${take}。`, frame(`take(${i}) = ${take}`, { [`n${i}`]: 'done' }, { [`n${i}`]: String(values[i]) }), {
          vars: vars(['take', take, 'done']),
          detail: '選んだので子は canTake=false で計算する。',
        });
      } else {
        t.push(11, `親を選んでいるのでノード ${i} は選べない。`, frame(`ノード ${i} は選択不可`, { [`n${i}`]: 'warn' }, { [`n${i}`]: '×' }), {
          vars: vars(['take', '-∞', 'warn']),
        });
      }

      const ans = Math.max(skip, take);
      memo.set(key, ans);
      t.push(14, `ノード ${i}（canTake=${canTake}）の答えは ${ans}。`, frame(`確定: ${ans}`, { [`n${i}`]: 'done' }, { [`n${i}`]: String(ans) }), {
        vars: vars(['ans', ans, 'done']),
      });
      return ans;
    }

    t.push(1, '根から DFS し、各部分木で「選ぶ/選ばない」の最大値を返す。', frame('開始'), {
      vars: vars(['nodes', values.filter((v) => v !== null).length]),
    });
    // use toCodeValues to keep code/output consistent conceptually (not needed at runtime)
    void toCodeValues(values);
    const ans = dfs(0, true);
    t.push(15, `全体の最大重みは ${ans}。`, frame('完了', { n0: 'done' }, { n0: String(ans) }), {
      vars: vars(['答え', ans, 'done']),
    });
    return t.done(String(ans));
  },
  cases: [
    { label: '根だけ', input: '9', expect: '9' },
    { label: '一直線', input: '3, 4, null, 5', expect: '8' },
    { label: '基本', input: '3, 2, 3, null, 3, null, 1', expect: '7' },
    { label: '根を選ばない', input: '4, 1, 2, 1, 3', expect: '8' },
  ],
  related: ['tree-dfs', 'house-robber'],
};
