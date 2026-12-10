import { describe, expect, it } from 'vitest';
import { LESSON_BY_ID } from '../lessons';
import { COMPARISONS, COMPARISON_BY_ID } from './comparisons';

const byId = (id: string) => COMPARISON_BY_ID.get(id)!;

describe('比較のデータ', () => {
  it('5 組以上の比較があり、関連教材は実在する', () => {
    expect(COMPARISONS.length).toBeGreaterThanOrEqual(5);
    for (const comparison of COMPARISONS) {
      expect(comparison.lessonIds.length).toBeGreaterThan(0);
      for (const lessonId of comparison.lessonIds) {
        expect(LESSON_BY_ID[lessonId], `${comparison.id}: ${lessonId}`).toBeDefined();
      }
      expect(comparison.presets.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('入力例はどちらのトレースも作れる', () => {
    for (const comparison of COMPARISONS) {
      for (const preset of comparison.presets) {
        const left = comparison.left.run(preset.input);
        const right = comparison.right.run(preset.input);
        expect(left.steps.length, `${comparison.id} / ${preset.label}`).toBeGreaterThan(0);
        expect(right.steps.length, `${comparison.id} / ${preset.label}`).toBeGreaterThan(0);
        expect(left.output.length).toBeGreaterThan(0);
        expect(right.output.length).toBeGreaterThan(0);
      }
    }
  });

  it('同じ答えを出す組では、両解法の出力が一致する', () => {
    const equalIds = ['sliding-window-vs-brute', 'prefix-sum-vs-brute', 'heap-vs-sort'];
    for (const id of equalIds) {
      const comparison = byId(id);
      for (const preset of comparison.presets) {
        expect(comparison.left.run(preset.input).output, `${id} / ${preset.label}`).toBe(
          comparison.right.run(preset.input).output,
        );
      }
    }
  });

  it('整列済みの入力では 2 ポインタとハッシュの答えが一致する', () => {
    const comparison = byId('two-pointers-vs-hash');
    const preset = comparison.presets[0];
    const expected = comparison.right.run(preset.input).output;
    expect(comparison.left.run(preset.input).output).toBe(expected);
  });

  it('未整列の反例では 2 ポインタが答えを落とし、ハッシュは見つける', () => {
    const comparison = byId('two-pointers-vs-hash');
    const preset = comparison.presets.find((item) => item.label.includes('反例'))!;
    expect(comparison.left.run(preset.input).output).toBe('[]');
    expect(comparison.right.run(preset.input).output).not.toBe('[]');
  });

  it('貪欲法の反例（1,3,4 で 6）は DP より多く使う', () => {
    const comparison = byId('greedy-vs-dp');
    const preset = comparison.presets.find((item) => item.label.includes('反例'))!;
    const greedy = comparison.left.run(preset.input);
    const dp = comparison.right.run(preset.input);
    expect(dp.output).toContain('2 枚');
    expect(greedy.output).toContain('3 枚');
  });

  it('BFS の手数は DFS 以下になる', () => {
    const comparison = byId('bfs-vs-dfs');
    for (const preset of comparison.presets) {
      const bfs = comparison.left.run(preset.input).output;
      const dfs = comparison.right.run(preset.input).output;
      const toNumber = (output: string) => (output === '到達不能' ? Infinity : Number(output.split(' ')[0]));
      expect(toNumber(bfs)).toBeLessThanOrEqual(toNumber(dfs));
    }
  });
});
