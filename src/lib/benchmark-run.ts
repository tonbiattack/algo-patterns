import type { BenchmarkPair } from '../data/benchmark';
import { median } from '../data/benchmark';

export interface SideMeasurement {
  ops: number;
  result: string;
  ms: number | null;
}

export interface PairMeasurement {
  size: number;
  a: SideMeasurement;
  b: SideMeasurement;
  runs: number;
  warmup: number;
  aborted: boolean;
  /** 1 回の計測が長すぎたときの注意 */
  heavy: boolean;
}

export interface MeasureOptions {
  runs?: number;
  warmup?: number;
  shouldStop?: () => boolean;
  /** 1 回がこれを超えたら、残りの回数を減らして UI を待たせすぎない */
  heavyMs?: number;
}

/**
 * 1 回ずつ処理を手放して、重い入力でも UI が固まり続けないようにする。
 * requestAnimationFrame は環境によっては発火しないため、タイマーで確実に待つ。
 */
const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const timed = (fn: (input: string) => { result: string; ops: number }, input: string) => {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const output = fn(input);
  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return { ...output, ms: end - start };
};

/**
 * 同じ入力で 2 つの解を交互に測る。
 * 操作回数は決定的、時間は環境依存なので、中央値と条件をセットで返す。
 */
export async function measurePair(
  pair: BenchmarkPair,
  size: number,
  options: MeasureOptions = {},
): Promise<PairMeasurement> {
  const runs = options.runs ?? 5;
  const warmup = options.warmup ?? 1;
  const heavyMs = options.heavyMs ?? 400;
  const input = pair.setup(size);

  for (let index = 0; index < warmup; index++) {
    timed(pair.runA, input);
    timed(pair.runB, input);
    await nextFrame();
  }

  const aTimes: number[] = [];
  const bTimes: number[] = [];
  let aOps = 0;
  let bOps = 0;
  let aResult = '';
  let bResult = '';
  let aborted = false;
  let heavy = false;

  for (let index = 0; index < runs; index++) {
    if (options.shouldStop?.()) {
      aborted = true;
      break;
    }
    const a = timed(pair.runA, input);
    const b = timed(pair.runB, input);
    aTimes.push(a.ms);
    bTimes.push(b.ms);
    if (index === 0) {
      aOps = a.ops;
      bOps = b.ops;
      aResult = a.result;
      bResult = b.result;
    }
    if (a.ms + b.ms > heavyMs) heavy = true;
    await nextFrame();
  }

  return {
    size,
    a: { ops: aOps, result: aResult, ms: median(aTimes) },
    b: { ops: bOps, result: bResult, ms: median(bTimes) },
    runs: aTimes.length,
    warmup,
    aborted,
    heavy,
  };
}

