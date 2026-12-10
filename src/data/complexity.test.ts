import { describe, expect, it } from 'vitest';
import {
  CURVES,
  EXPONENTIAL_LIMIT,
  MEASURED,
  MAX_N,
  MIN_N,
  displayOps,
  formatOps,
} from './complexity';

const curve = (id: string) => CURVES.find((item) => item.id === id)!;

describe('計算量のデータ', () => {
  it('n が大きいほど対数 < 線形 < 線形対数 < 二乗 の順に増える', () => {
    for (const n of [16, 32, MAX_N]) {
      expect(curve('log').ops(n)).toBeLessThan(curve('linear').ops(n));
      expect(curve('linear').ops(n)).toBeLessThan(curve('n-log-n').ops(n));
      expect(curve('n-log-n').ops(n)).toBeLessThanOrEqual(curve('quadratic').ops(n));
    }
  });

  it('指数は上限を超えたら計算しない', () => {
    expect(displayOps(curve('exponential'), EXPONENTIAL_LIMIT)).toBe(2 ** EXPONENTIAL_LIMIT);
    expect(displayOps(curve('exponential'), EXPONENTIAL_LIMIT + 1)).toBeNull();
  });

  it('二分探索の比較回数は log2(n)+1 を超えない', () => {
    for (const n of [1, 2, 3, 8, 16, 64, 1000]) {
      const measured = MEASURED.find((item) => item.id === 'binary-search')!;
      expect(measured.ops(n)).toBeLessThanOrEqual(Math.ceil(Math.log2(n + 1)) + 1);
    }
  });

  it('マージの比較回数は要素数に対して線形に収まる', () => {
    for (const n of [1, 4, 16, 64]) {
      const measured = MEASURED.find((item) => item.id === 'merge')!;
      expect(measured.ops(n)).toBeGreaterThanOrEqual(0);
      expect(measured.ops(n)).toBeLessThanOrEqual(2 * n);
    }
  });

  it('操作回数の表記は桁を丸める', () => {
    expect(formatOps(1)).toBe('1');
    expect(formatOps(12_345)).toBe('1.2 万');
    expect(formatOps(Number.POSITIVE_INFINITY)).toBe('—');
  });

  it('スライダーの範囲は 1 以上 64 以下', () => {
    expect(MIN_N).toBe(1);
    expect(MAX_N).toBe(64);
  });
});
