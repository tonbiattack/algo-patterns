// 状態を持つクラス（操作列を再生して戻り値を比べる）教材のアダプタ。
// kind: 'ops' のときは verify-exec.mjs が「コンストラクタ → 操作列」を再生する。
const token = (value) => (/^-?\d+(?:\.\d+)?$/.test(value) ? Number(value) : value);

const lines = (raw) =>
  raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const lineOps = (raw) =>
  lines(raw).map((line) => {
    const [name, ...args] = line.split(/\s+/);
    return [name, ...args.map(token)];
  });

export default {
  'min-stack': {
    kind: 'ops',
    cls: 'MinStack',
    ctor: 'Constructor',
    ops: lineOps,
    returns: ['top', 'getMin'],
  },
  'median-stream': {
    kind: 'ops',
    cls: 'MedianFinder',
    ctor: 'zero:MedianFinder',
    ops: (raw) =>
      raw
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)
        .flatMap((value) => [['addNum', Number(value)], ['findMedian']]),
    returns: ['findMedian'],
  },
  'lru-cache': {
    kind: 'ops',
    cls: 'LRUCache',
    ctor: 'NewLRUCache',
    setup: (raw) => [Number(raw.split('|')[0].trim())],
    ops: (raw) =>
      raw
        .split('|')[1]
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
        .map((entry) => {
          const [name, ...args] = entry.split(/\s+/);
          return [name, ...args.map(Number)];
        }),
    returns: ['get'],
  },
  'design-twitter': {
    kind: 'ops',
    cls: 'Twitter',
    ctor: 'Constructor',
    ops: lineOps,
    returns: ['getNewsFeed'],
    names: {
      python: { post: 'postTweet' },
      go: { post: 'PostTweet' },
    },
  },
  'detect-squares': {
    kind: 'ops',
    cls: 'DetectSquares',
    ctor: 'Constructor',
    ops: (raw) =>
      lines(raw).map((line) => {
        const [name, x, y] = line.split(/\s+/);
        return [name, [Number(x), Number(y)]];
      }),
    returns: ['count'],
  },
  'design-add-and-search-words-data-structure': {
    kind: 'ops',
    cls: 'WordDictionary',
    ctor: 'Constructor',
    ops: lineOps,
    returns: ['search'],
  },
  'kth-largest-element-in-a-stream': {
    kind: 'ops',
    cls: 'KthLargest',
    ctor: 'Constructor',
    setup: (raw) => {
      const [k, initial] = raw.split('|');
      const nums = initial.trim() === '-' || initial.trim() === '' ? [] : initial.split(',').map(Number);
      return [Number(k.trim()), nums];
    },
    ops: (raw) =>
      raw
        .split('|')
        .slice(2)
        .join('|')
        .split(/[\n|]/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((entry) => {
          const [name, value] = entry.split(/\s+/);
          return [name, Number(value)];
        }),
    returns: ['add'],
  },
  'time-based-key-value-store': {
    kind: 'ops',
    cls: 'TimeMap',
    ctor: 'Constructor',
    ops: lineOps,
    returns: ['get'],
  },
};
