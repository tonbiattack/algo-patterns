export default {
  'difference-array': {
    fn: 'applyRangeUpdates',
    args: (raw) => {
      const [arrPart, updatesPart] = raw.split('|').map((part) => part.trim());
      const nums = arrPart.split(',').map((value) => value.trim()).filter(Boolean).map(Number);
      const updates =
        updatesPart === '-'
          ? []
          : updatesPart.split(',').map((token) => {
              const m = token.trim().match(/^(-?\d+)-(-?\d+):(-?\d+)$/);
              return [Number(m[1]), Number(m[2]), Number(m[3])];
            });
      return [nums, updates];
    },
    expect: (output) => output.replace(/[[\]\s]/g, '').split(',').filter(Boolean).map(Number),
  },
  'coordinate-compression': {
    fn: 'compress',
    args: (raw) => [raw.split(',').map((value) => value.trim()).filter(Boolean).map(Number)],
    expect: (output) => output.replace(/[[\]\s]/g, '').split(',').filter(Boolean).map(Number),
  },
  kadane: {
    fn: 'maxSubArray',
    args: (raw) => [raw.split(',').map((value) => value.trim()).filter(Boolean).map(Number)],
    expect: (output) => Number(output),
  },
  'kmp-search': {
    fn: 'kmpSearch',
    args: (raw) => {
      const [text, pattern] = raw.split('|').map((part) => part.trim());
      return [text, pattern];
    },
    expect: (output) => Number(output),
  },
  'z-algorithm': {
    fn: 'zAlgorithm',
    args: (raw) => [raw.trim()],
    expect: (output) => output.replace(/[[\]\s]/g, '').split(',').filter(Boolean).map(Number),
  },
  'rolling-hash': {
    fn: 'rollingHashSearch',
    args: (raw) => {
      const [text, pattern] = raw.split('|').map((part) => part.trim());
      return [text, pattern];
    },
    expect: (output) => Number(output),
  },
  'sliding-window-max': {
    fn: 'maxSlidingWindow',
    args: (raw) => {
      const [nums, k] = raw.split('|').map((part) => part.trim());
      return [nums.split(',').map((value) => value.trim()).filter(Boolean).map(Number), Number(k)];
    },
    expect: (output) => output.replace(/[[\]\s]/g, '').split(',').filter(Boolean).map(Number),
  },
  'quickselect-kth': {
    fn: 'quickselectKth',
    args: (raw) => {
      const [nums, k] = raw.split('|').map((part) => part.trim());
      return [nums.split(',').map((value) => value.trim()).filter(Boolean).map(Number), Number(k)];
    },
    expect: (output) => Number(output),
  },
  'fenwick-tree': {
    fn: 'fenwickDemo',
    args: (raw) => {
      const [arrPart, opsPart] = raw.split('|').map((part) => part.trim());
      const nums = arrPart.split(',').map((value) => value.trim()).filter(Boolean).map(Number);
      const ops = opsPart.split(',').map((token) => {
        const part = token.trim();
        const add = part.match(/^add\((\d+);(-?\d+)\)$/i);
        if (add) return [0, Number(add[1]), Number(add[2])];
        const sum = part.match(/^sum\((\d+);(\d+)\)$/i);
        return [1, Number(sum[1]), Number(sum[2])];
      });
      return [nums, ops];
    },
    expect: (output) => output.replace(/[[\]\s]/g, '').split(',').filter(Boolean).map(Number),
  },
  'segment-tree': {
    fn: 'segmentTreeDemo',
    args: (raw) => {
      const [arrPart, opsPart] = raw.split('|').map((part) => part.trim());
      const nums = arrPart.split(',').map((value) => value.trim()).filter(Boolean).map(Number);
      const ops = opsPart.split(',').map((token) => {
        const part = token.trim();
        const set = part.match(/^set\((\d+);(-?\d+)\)$/i);
        if (set) return [0, Number(set[1]), Number(set[2])];
        const sum = part.match(/^sum\((\d+);(\d+)\)$/i);
        return [1, Number(sum[1]), Number(sum[2])];
      });
      return [nums, ops];
    },
    expect: (output) => output.replace(/[[\]\s]/g, '').split(',').filter(Boolean).map(Number),
  },
};
