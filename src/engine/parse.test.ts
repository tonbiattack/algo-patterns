import { describe, expect, it } from 'vitest';
import {
  InputError,
  formatNumberList,
  parseEdges,
  parseInteger,
  parseIntervals,
  parseLevelOrder,
  parseNumberList,
  parseNumberMatrix,
  parsePairs,
  parseText,
} from './parse';

describe('parseNumberList', () => {
  it('カンマ・空白・改行・角括弧を受け付ける', () => {
    expect(parseNumberList('3, 1, 4')).toEqual([3, 1, 4]);
    expect(parseNumberList('[3 1 4]')).toEqual([3, 1, 4]);
    expect(parseNumberList('3\n1\n4')).toEqual([3, 1, 4]);
    expect(parseNumberList('-2, -1, 0')).toEqual([-2, -1, 0]);
  });

  it('空・非整数・個数制約を日本語で拒否する', () => {
    expect(() => parseNumberList('  ')).toThrow(InputError);
    expect(() => parseNumberList('1, a')).toThrow(/整数ではありません/);
    expect(() => parseNumberList('1, 2', { min: 3 })).toThrow(/3 個以上/);
    expect(() => parseNumberList('1, 2, 3', { max: 2 })).toThrow(/2 個まで/);
  });
});

describe('parseText', () => {
  it('引用符を外し、長さを検証する', () => {
    expect(parseText('"level"')).toBe('level');
    expect(parseText('「あいう」')).toBe('あいう');
    expect(() => parseText('a b')).toThrow(/空白を含めず/);
    expect(parseText('a b', { allowSpace: true })).toBe('a b');
    expect(() => parseText('abc', { max: 2 })).toThrow(/2 文字まで/);
  });
});

describe('parseNumberMatrix', () => {
  it('行と列を分ける', () => {
    expect(parseNumberMatrix('1 2; 3 4')).toEqual([
      [1, 2],
      [3, 4],
    ]);
    expect(parseNumberMatrix('[1,2]\n[3,4]')).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });

  it('列数の不一致を拒否する', () => {
    expect(() => parseNumberMatrix('1 2 3\n4 5')).toThrow(/列数を揃えて/);
  });
});

describe('parseIntervals', () => {
  it('複数の区間記法を受け付ける', () => {
    expect(parseIntervals('1-3, 2-6')).toEqual([
      { start: 1, end: 3 },
      { start: 2, end: 6 },
    ]);
    expect(parseIntervals('[1..4]')).toEqual([{ start: 1, end: 4 }]);
  });

  it('開始が終了より後なら拒否する', () => {
    expect(() => parseIntervals('5-2')).toThrow(/開始が終了より後/);
    expect(() => parseIntervals('abc')).toThrow(InputError);
  });
});

describe('parseEdges', () => {
  it('無向辺と有向辺を判定する', () => {
    expect(parseEdges('A-B, B-C')).toEqual({
      nodes: ['A', 'B', 'C'],
      edges: [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
      ],
    });
    expect(parseEdges('A->B', { directed: true }).edges).toEqual([{ from: 'A', to: 'B' }]);
  });

  it('向きの不一致と自己ループを拒否する', () => {
    expect(() => parseEdges('A->B')).toThrow(/矢印を外して/);
    expect(() => parseEdges('A-B', { directed: true })).toThrow(/有向辺が必要/);
    expect(() => parseEdges('A-A')).toThrow(/自己ループ/);
  });
});

describe('parseLevelOrder', () => {
  it('null を空きとして読む', () => {
    expect(parseLevelOrder('3, 9, 20, null, null, 15, 7')).toEqual([3, 9, 20, null, null, 15, 7]);
    expect(parseLevelOrder('1')).toEqual([1]);
  });

  it('根が null の木を拒否する', () => {
    expect(() => parseLevelOrder('null, 1')).toThrow(/根/);
  });
});

describe('parsePairs / parseInteger / formatNumberList', () => {
  it('ペア・整数・整形', () => {
    expect(parsePairs('1-2, 3:4')).toEqual([
      [1, 2],
      [3, 4],
    ]);
    expect(parseInteger('7', { min: 1, max: 9 })).toBe(7);
    expect(() => parseInteger('10', { max: 9 })).toThrow(/9 以下/);
    expect(formatNumberList([1, 2, 3])).toBe('1, 2, 3');
  });
});
