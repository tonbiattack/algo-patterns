import { describe, expect, it } from 'vitest';
import {
  arr,
  bits,
  buildGraph,
  buildTree,
  intervals,
  MAX_TRACE_STEPS,
  ptr,
  queue,
  range,
  stack,
  table,
  TraceBuilder,
  vars,
} from './kit';
import type { Frame } from './types';
import { InputError } from './parse';

const frame: Frame = { arrays: [arr([1, 2, 3], { pointers: [ptr(1, 'i')] })] };

describe('TraceBuilder', () => {
  it('ステップを積み、出力を返す', () => {
    const trace = new TraceBuilder()
      .push(1, '開始', frame, { vars: vars(['i', 0, 'active']) })
      .push(2, '終了', frame, { detail: '完了' })
      .done('3');

    expect(trace.output).toBe('3');
    expect(trace.steps).toHaveLength(2);
    expect(trace.steps[0].vars?.[0]).toEqual({ name: 'i', value: 0, tone: 'active' });
    expect(trace.steps[1].detail).toBe('完了');
  });

  it('ステップが空なら Trace を作らない', () => {
    expect(() => new TraceBuilder().done('')).toThrow(/at least one step/);
  });
});

describe('レイヤーのビルダー', () => {
  it('arr / table / range / ptr がそのまま値を持つ', () => {
    const layer = arr([3, 1, 4], { pointers: [ptr(0, 'lo'), ptr(2, 'hi', 'compare')], indexBase: 1 });
    expect(layer.kind).toBe('array');
    expect(layer.values).toEqual([3, 1, 4]);
    expect(layer.pointers?.[1].tone).toBe('compare');
    expect(range(1, 3, '窓', 'done')).toEqual({ from: 1, to: 3, label: '窓', tone: 'done' });
    expect(table([[1, 2]], { rowLabels: ['a'] }).rows).toEqual([[1, 2]]);
  });
});

describe('buildTree', () => {
  it('レベル順配列からノードと辺を作る', () => {
    const tree = buildTree([3, 9, 20, null, null, 15, 7]);
    expect(tree.nodes.map((node) => node.id)).toEqual(['n0', 'n1', 'n2', 'n5', 'n6']);
    expect(tree.edges).toEqual([
      { from: 'n0', to: 'n1' },
      { from: 'n0', to: 'n2' },
      { from: 'n2', to: 'n5' },
      { from: 'n2', to: 'n6' },
    ]);
    expect(tree.width).toBeGreaterThan(0);
    tree.nodes.forEach((node) => {
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.x).toBeLessThanOrEqual(tree.width ?? 0);
    });
  });

  it('1 ノードでも描ける', () => {
    const tree = buildTree([1]);
    expect(tree.nodes).toHaveLength(1);
    expect(tree.edges).toHaveLength(0);
  });
});

describe('buildGraph', () => {
  it('ノード数と辺を保ち、座標を付ける', () => {
    const graph = buildGraph(
      ['A', 'B', 'C'],
      [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
      ],
      { layout: 'grid', columns: 3, directed: true },
    );
    expect(graph.nodes).toHaveLength(3);
    expect(graph.nodes[0].label).toBe('A');
    expect(graph.edges.every((edge) => edge.directed)).toBe(true);
    graph.nodes.forEach((node) => {
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.y).toBeGreaterThanOrEqual(0);
    });
  });
});

describe('フレームのスナップショット', () => {
  it('arr は生成後に元配列が変わっても値を保持する', () => {
    const values = [1, 2, 3];
    const frame = arr(values);
    values[0] = 99;
    values.push(4);
    expect(frame.values).toEqual([1, 2, 3]);
  });

  it('table は生成後に元配列が変わっても値を保持する', () => {
    const rows = [
      [1, 2],
      [3, 4],
    ];
    const frame = table(rows);
    rows[0][0] = 99;
    rows.push([5, 6]);
    expect(frame.rows).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });

  it('stack / queue / bits / intervals も複製する', () => {
    const items = [1, 2];
    const stackLayer = stack(items);
    const queueLayer = queue(items);
    const bitsValue: (0 | 1)[] = [1, 0, 1];
    const bitsLayer = bits(bitsValue);
    const spans = [{ start: 0, end: 2, label: 'a' }];
    const intervalLayer = intervals(spans, 10);

    items.push(3);
    bitsValue[0] = 0;
    spans[0].start = 5;

    expect(stackLayer.items).toEqual([1, 2]);
    expect(queueLayer.items).toEqual([1, 2]);
    expect(bitsLayer.bits).toEqual([1, 0, 1]);
    expect(intervalLayer.intervals[0].start).toBe(0);
  });

  it('ステップ数が上限を超えたら InputError を投げる', () => {
    const builder = new TraceBuilder();
    for (let index = 0; index < MAX_TRACE_STEPS; index += 1) {
      builder.push(1, 'step', {});
    }
    expect(() => builder.push(1, 'overflow', {})).toThrow(InputError);
  });
});
