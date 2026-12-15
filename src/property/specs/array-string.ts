import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertTrue, mapToText, parseNumberList } from '../helpers';

export const arrayStringSpecs: PropertySpec[] = [
  {
    id: 'two-sum',
    property: '返した 2 添字は異なり、値の和が目標に一致するか、解が存在しない',
    raw: mapToText(
      fc.tuple(fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 2, maxLength: 8 }), fc.integer({ min: -25, max: 25 })),
      ([nums, target]) => `${nums.join(', ')} | ${target}`,
    ),
    parseArgs: (raw) => {
      const [nums, target] = raw.split('|');
      return [parseNumberList(nums), Number(target.trim())];
    },
    parseOutput: (output) => JSON.parse(output),
    check: ({ actual, args }) => {
      const [nums, target] = args as [number[], number];
      const pair = actual as number[];
      const exists = nums.some((value, i) => nums.some((other, j) => i !== j && value + other === target));
      if (pair.length === 0) {
        assertTrue(!exists, '解が存在するのに [] を返した');
        return;
      }
      assertTrue(pair.length === 2, '2 添字でない');
      const [i, j] = pair;
      assertTrue(i !== j, '同じ添字を返した');
      assertTrue(i >= 0 && j >= 0 && i < nums.length && j < nums.length, '添字が範囲外');
      assertTrue(nums[i] + nums[j] === target, `和が目標と違う: ${nums[i]} + ${nums[j]} != ${target}`);
    },
  },
];

