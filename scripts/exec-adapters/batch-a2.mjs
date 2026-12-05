function numbers(raw) {
  return raw
    .trim()
    .replace(/^\[/, '')
    .replace(/\]$/, '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map(Number);
}

function parseSide(text, name) {
  const t = text.trim().replace(/^\[/, '').replace(/\]$/, '').trim();
  if (t === '' || t === '-') return [];
  return t
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((part) => {
      const n = Number(part);
      if (!Number.isFinite(n)) throw new Error(`${name} has non-number: ${part}`);
      return n;
    });
}

function parseMatrix(raw) {
  return raw
    .trim()
    .split(/[;\n]/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line
        .replace(/^\[/, '')
        .replace(/\]$/, '')
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number),
    );
}

export default {
  'sparse-table': {
    fn: 'sparseTableMin',
    args: (raw) => {
      const [nums, left, right] = raw.split('|');
      return [numbers(nums), Number(left.trim()), Number(right.trim())];
    },
    expect: (output) => Number(output),
  },
  'ternary-search': {
    fn: 'ternarySearchPeak',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'prefix-sum-2d': {
    fn: 'prefixSum2d',
    args: (raw) => {
      const [grid, r1, c1, r2, c2] = raw.split('|');
      return [parseMatrix(grid), Number(r1.trim()), Number(c1.trim()), Number(r2.trim()), Number(c2.trim())];
    },
    expect: (output) => Number(output),
  },
  'anagram-window': {
    fn: 'anagramWindow',
    args: (raw) => {
      const [s, p] = raw.split('|');
      return [s.trim(), p.trim()];
    },
    expect: (output) => Number(output),
  },
  'group-anagrams': {
    fn: 'groupAnagrams',
    args: (raw) => [raw.split(/[\s,]+/).map((w) => w.trim()).filter(Boolean)],
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'merge-sorted-arrays': {
    fn: 'mergeSortedArrays',
    args: (raw) => {
      const [a, b] = raw.split('|');
      return [parseSide(a, 'A'), parseSide(b, 'B')];
    },
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'remove-duplicates': {
    fn: 'removeDuplicates',
    args: (raw) => [parseSide(raw, 'nums')],
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'rotate-array': {
    fn: 'rotateArray',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [parseSide(nums, 'nums'), Number(k.trim())];
    },
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'next-permutation': {
    fn: 'nextPermutation',
    args: (raw) => [numbers(raw)],
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'majority-element': {
    fn: 'majorityElement',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
};
