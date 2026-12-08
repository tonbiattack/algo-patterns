import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 1, max: 14, name: 'prices' });
}

function run(raw: string): Trace {
  const prices = parse(raw);
  const t = new TraceBuilder();
  let minPrice = prices[0];
  let minIndex = 0;
  let bestProfit = 0;
  let buyIndex = 0;
  let sellIndex = 0;

  const frame = (i: number | null, marks: { index: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[]) => ({
    arrays: [
      arr(prices, {
        label: 'prices',
        pointers: i === null ? [] : [ptr(i, 'i')],
        marks,
      }),
    ],
  });

  t.push(
    2,
    `minPrice = prices[0] = ${minPrice}。最小価格と最大利益を更新しながら走査する。`,
    frame(0, [{ index: 0, tone: 'active' }]),
    { vars: vars(['i', 0], ['minPrice', minPrice], ['profit', 0]) },
  );

  for (let i = 1; i < prices.length; i++) {
    const price = prices[i];
    t.push(
      4,
      `i=${i}、price=${price}。まず minPrice=${minPrice} との差益を確認する。`,
      frame(i, [
        { index: minIndex, tone: 'compare' },
        { index: i, tone: 'active' },
      ]),
      { vars: vars(['i', i], ['price', price], ['minPrice', minPrice]) },
    );

    const profit = price - minPrice;
    if (profit > bestProfit) {
      bestProfit = profit;
      buyIndex = minIndex;
      sellIndex = i;
      t.push(
        7,
        `profit=${price}-${minPrice}=${profit} が最大利益を更新。買い=${buyIndex}、売り=${sellIndex}。`,
        frame(i, [
          { index: buyIndex, tone: 'done' },
          { index: sellIndex, tone: 'done' },
        ]),
        { vars: vars(['i', i], ['profit', profit, 'done'], ['bestProfit', bestProfit, 'done']) },
      );
    } else {
      t.push(
        9,
        `profit=${price}-${minPrice}=${profit}。最大利益 ${bestProfit} は更新しない。`,
        frame(i, [
          { index: minIndex, tone: 'compare' },
          { index: i, tone: 'active' },
        ]),
        { vars: vars(['i', i], ['profit', profit], ['bestProfit', bestProfit]) },
      );
    }

    if (price < minPrice) {
      minPrice = price;
      minIndex = i;
      t.push(
        12,
        `price=${price} が最小価格を更新。以降の売却候補はここから考える。`,
        frame(i, [{ index: i, tone: 'warn' }]),
        { vars: vars(['i', i], ['minPrice', minPrice, 'warn'], ['minIndex', minIndex]) },
      );
    }
  }

  t.push(
    15,
    `走査完了。最大利益は ${bestProfit}（買い=${buyIndex}, 売り=${sellIndex}）。`,
    frame(null, [
      { index: buyIndex, tone: 'done' },
      { index: sellIndex, tone: 'done' },
    ]),
    { vars: vars(['答え', bestProfit, 'done']) },
  );

  return t.done(String(bestProfit));
}

const codeTs = `function maxProfit(prices: number[]): number {
  let minPrice = prices[0];
  let bestProfit = 0;
  for (let i = 1; i < prices.length; i++) {
    const price = prices[i];
    const profit = price - minPrice;
    if (profit > bestProfit) {
      bestProfit = profit;
    }
    if (price < minPrice) {
      minPrice = price;
    }
  }
  return bestProfit;
}`;

const codePython = `def max_profit(prices):
    min_price = prices[0]
    best_profit = 0
    for i in range(1, len(prices)):
        price = prices[i]
        profit = price - min_price
        if profit > best_profit:
            best_profit = profit
        if price < min_price:
            min_price = price
    return best_profit`;

const codeGo = `func maxProfit(prices []int) int {
	minPrice := prices[0]
	bestProfit := 0
	for i := 1; i < len(prices); i++ {
		price := prices[i]
		profit := price - minPrice
		if profit > bestProfit {
			bestProfit = profit
		}
		if price < minPrice {
			minPrice = price
		}
	}
	return bestProfit
}`;

export const bestTimeBuySellStock: Lesson = {
  id: 'best-time-to-buy-and-sell-stock',
  plate: 109,
  title: 'Best Time to Buy and Sell Stock',
  pattern: '最小価格の走査',
  category: 'array-string',
  difficulty: 'basic',
  summary: '左から走査しながら最小価格を保持し、その時点で売った利益の最大値を更新する。',
  tags: ['array', 'greedy', 'one-pass'],
  problem:
    '株価の配列 prices が与えられる。1回だけ買って後で1回売るとき、得られる最大利益を返せ。利益が出ない場合は 0 を返す。',
  inputSpec: 'カンマ区切りの整数列（各要素は価格）。例: 7,1,5,3,6,4',
  outputSpec: '最大利益を整数で返す。利益が出ないなら 0。',
  constraints: ['1 ≤ prices.length ≤ 10^5', '0 ≤ prices[i] ≤ 10^4'],
  applicability: [
    '買う日は売る日より前でなければならない。',
    '過去の最小値だけを覚えれば将来の各候補を評価できる。',
    '一度の走査で最適解を出したい。',
  ],
  counterexamples: [
    '複数回売買できる場合は別の貪欲法（上り坂を積む）になる。',
    '売買に手数料やクールダウンがある場合はDPが必要。',
  ],
  insight:
    'i 日目に売るなら最良の買い日は 0..i-1 の最小価格の日。だから走査しながら minPrice を更新し、price-minPrice の最大値を取ればよい。',
  pitfalls: [
    'minPrice を更新する前に profit を計算しないと同日売買を許してしまう実装になりやすい（この問題では0なので結果は同じだが意図がぶれる）。',
    '利益が負のときに答えを負にしない。0 を下限にする。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '最小価格と最大利益だけを保持する。' },
  bruteForce: {
    name: '全ての買い日・売り日を試す',
    time: 'O(n²)',
    space: 'O(1)',
    description: '各買い日に対して後ろの売り日を全探索して最大利益を求める。',
  },
  defaultInput: '7,1,5,3,6,4',
  presets: [
    { label: '基本', input: '7,1,5,3,6,4' },
    { label: '下落のみ', input: '7,6,4,3,1' },
    { label: '上昇', input: '1,2,5' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: '7,1,5,3,6,4', expect: '5' },
    { label: '下落のみ', input: '7,6,4,3,1', expect: '0' },
    { label: '上昇', input: '1,2,5', expect: '4' },
  ],
};
