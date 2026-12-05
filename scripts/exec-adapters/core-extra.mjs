/**
 * 既存 40 教材のうち、2026-12-05 時点で未対応だったもののアダプタ。
 * 入れ子の配列など、言語間で表現が揃っている出力だけを対象にする。
 */

function numbers(raw) {
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map(Number);
}

/** "1-3, 2-6" → [[1, 3], [2, 6]] */
function intervals(raw) {
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.split('-').map((value) => Number(value.trim())));
}

/** "[1, 2] [3]" → [[1, 2], [3]] */
function flatLists(output) {
  const matches = output.match(/\[[^\]]*\]/g) ?? [];
  return matches.map((match) => (match === '[]' ? [] : numbers(match.slice(1, -1))));
}

/** "1-6, 8-10" → [[1, 6], [8, 10]] */
function intervalOutput(output) {
  return output
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.split('-').map((value) => Number(value.trim())));
}

export default {
  'range-sum-query': {
    fn: 'rangeSum',
    args: (raw) => {
      const [nums, left, right] = raw.split('|');
      return [numbers(nums), Number(left.trim()), Number(right.trim())];
    },
    expect: (output) => Number(output),
  },
  'merge-intervals': {
    fn: 'merge',
    args: (raw) => [intervals(raw)],
    expect: (output) => intervalOutput(output),
    normalize: (value) => (value ?? []).map((pair) => pair.map(Number)),
  },
  'interval-scheduling': {
    fn: 'intervalScheduling',
    args: (raw) => [intervals(raw)],
    expect: (output) => Number(output),
  },
  'topological-sort': {
    fn: 'topologicalSort',
    args: (raw) => {
      const edges = raw
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => part.split('->').map((value) => value.trim()));
      const nodes = [...new Set(edges.flat())].sort();
      return [nodes, edges];
    },
    expect: (output) => output.trim().split(/\s+/),
    // 閉路があると null を返す実装なので、トレースの表記に合わせる。
    normalize: (value) => value ?? ['閉路あり'],
  },
  subsets: {
    fn: 'subsets',
    args: (raw) => [numbers(raw)],
    expect: (output) => flatLists(output),
    normalize: (value) => value ?? [],
  },
  'bitmask-subsets': {
    fn: 'subsets',
    args: (raw) => [numbers(raw)],
    expect: (output) => flatLists(output),
    normalize: (value) => value ?? [],
  },
  permutations: {
    fn: 'permute',
    args: (raw) => [numbers(raw)],
    expect: (output) => flatLists(output),
    normalize: (value) => value ?? [],
  },
  combinations: {
    fn: 'combine',
    args: (raw) => {
      const [n, k] = raw.split('|');
      return [Number(n.trim()), Number(k.trim())];
    },
    expect: (output) => flatLists(output),
    normalize: (value) => value ?? [],
  },
  'combination-sum': {
    fn: 'combinationSum',
    args: (raw) => {
      const [candidates, target] = raw.split('|');
      return [numbers(candidates), Number(target.trim())];
    },
    expect: (output) => flatLists(output),
    normalize: (value) => value ?? [],
  },
};
