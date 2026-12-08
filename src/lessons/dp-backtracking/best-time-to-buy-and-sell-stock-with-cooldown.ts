import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function maxProfit(prices: number[]): number {
  let hold = -Infinity;
  let sold = 0;
  let rest = 0;
  for (const price of prices) {
    const prevSold = sold;
    sold = hold + price;
    hold = Math.max(hold, rest - price);
    rest = Math.max(rest, prevSold);
  }
  return Math.max(sold, rest);
}`;

const CODE_PYTHON = `def max_profit(prices: list[int]) -> int:
    hold = float("-inf")
    sold = 0
    rest = 0
    for price in prices:
        prev_sold = sold
        sold = hold + price
        hold = max(hold, rest - price)
        rest = max(rest, prev_sold)
    return max(sold, rest)`;

const CODE_GO = `func maxProfit(prices []int) int {
	hold := math.MinInt / 2
	sold := 0
	rest := 0
	for _, price := range prices {
		prevSold := sold
		sold = hold + price
		hold = max(hold, rest-price)
		rest = max(rest, prevSold)
	}
	if sold > rest {
		return sold
	}
	return rest
}`;

function parse(raw: string): number[] {
  const prices = parseNumberList(raw, { name: 'prices', min: 1, max: 20 });
  for (const p of prices) {
    if (p < 0 || p > 1000) {
      throw new InputError('価格は 0 以上 1000 以下の整数にしてください。');
    }
  }
  return prices;
}

export const bestTimeToBuyAndSellStockWithCooldown: Lesson = {
  id: 'best-time-to-buy-and-sell-stock-with-cooldown',
  plate: 184,
  title: 'Best Time to Buy and Sell Stock with Cooldown',
  pattern: '状態機械DP（持つ/売った/休み）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary:
    '株を何度でも売買できるが、売った翌日はクールダウンで買えない。持っている・売った直後・休みの3状態をDPで更新して最大利益を求める。',
  tags: ['dp', 'state-machine', 'stock'],
  problem:
    '株価の配列 prices が与えられる（prices[i] は i 日目の価格）。好きな回数だけ売買できるが、同時に持てる株は 1 つまで。株を売った翌日はクールダウンで買えない。達成できる最大利益を返せ。',
  inputSpec: 'カンマ区切りの整数列（各要素は日ごとの株価）。例: 1,2,3,0,2',
  outputSpec: '最大利益を整数で返す。',
  constraints: ['1 <= prices.length <= 5000（可視化入力は 20 要素まで）', '0 <= prices[i] <= 1000'],
  applicability: [
    '売買の制約（クールダウン、手数料など）で「いつ買えるか」が状態に依存するとき。',
    '日ごとの行動を少数の状態（持つ/持たない等）に圧縮できるとき。',
  ],
  counterexamples: [
    'クールダウンが無く回数無制限なら、上り坂を積む貪欲法で O(n) で解ける。',
    '売買が 1 回だけなら最小価格の走査で十分（Best Time to Buy and Sell Stock）。',
  ],
  insight:
    '各日の終わりの状態を 3 つに分ける。hold=株を持っている最大利益、sold=今日売った最大利益（明日はクールダウン）、rest=持っておらず買える状態の最大利益。翌日は sold からしか rest に影響しないため、クールダウンが自然に表現できる。',
  pitfalls: [
    'sold を更新する前に prevSold として退避しないと、rest の更新で同日売却の情報が混ざる。',
    'hold の初期値は -∞（まだ何も買っていない）。0 にすると「無料で持っている」扱いになる。',
    '「売った翌日買えない」は rest を prevSold から更新することで表す（sold 当日は rest にしない）。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: 'n は日数。状態は 3 変数だけで持ち回せる。' },
  bruteForce: {
    name: '全ての売買タイミングを探索',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '各日について買う/売る/何もしないを分岐すると指数通りになる。メモ化すれば状態数に落ちる。',
  },
  defaultInput: '1, 2, 3, 0, 2',
  presets: [
    { label: '基本', input: '1, 2, 3, 0, 2' },
    { label: '上昇のみ', input: '1, 2, 3, 4, 5' },
    { label: '1日だけ', input: '5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const prices = parse(raw);
    const t = new TraceBuilder();
    let hold = -Infinity;
    let sold = 0;
    let rest = 0;

    const fmtHold = (v: number) => (v === -Infinity ? '-∞' : String(v));

    t.push(2, 'hold=-∞, sold=0, rest=0 で初期化する。まだ何も持っていない。', {
      arrays: [arr(prices, { label: 'prices', indexBase: 0 })],
    }, {
      vars: vars(['hold', '-∞'], ['sold', 0], ['rest', 0]),
    });

    for (let i = 0; i < prices.length; i++) {
      const price = prices[i];
      const prevSold = sold;
      const nextSold = hold === -Infinity ? -Infinity : hold + price;
      const nextHold = Math.max(hold, rest - price);
      const nextRest = Math.max(rest, prevSold);

      // sold = hold + price
      sold = nextSold;
      t.push(7, `${i + 1} 日目（price=${price}）: 今日売るなら sold = hold + price = ${fmtHold(hold === -Infinity ? -Infinity : hold)} + ${price} = ${fmtHold(sold)}。`, {
        arrays: [arr(prices, { label: 'prices', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'active' }], indexBase: 0 })],
      }, {
        vars: vars(['i', i, 'active'], ['price', price], ['prevSold', prevSold], ['sold', fmtHold(sold), 'compare']),
        detail: '持っていた株を今日売る（売った翌日はクールダウン）。prevSold は更新前の sold を退避した値。',
      });

      // hold/rest update
      const holdBefore = hold;
      hold = nextHold;
      const restBefore = rest;
      rest = nextRest;
      t.push(9, `hold = max(${fmtHold(holdBefore)}, rest-price=${restBefore}-${price}=${restBefore - price}) = ${fmtHold(hold)}、rest = max(${restBefore}, prevSold=${prevSold}) = ${rest}。`, {
        arrays: [arr(prices, { label: 'prices', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'active' }], indexBase: 0 })],
      }, {
        vars: vars(['hold', fmtHold(hold), hold === holdBefore ? 'muted' : 'done'], ['rest', rest, rest === restBefore ? 'muted' : 'done']),
        detail: hold === holdBefore
          ? '持ち続ける方が良く、休み状態も prevSold で更新判定する。'
          : '今日買う（rest から遷移）方が良い。昨日売った場合は今日がクールダウン。',
      });
    }

    const ans = Math.max(sold, rest);
    t.push(11, `最後に max(sold=${fmtHold(sold)}, rest=${rest}) = ${ans} を返す。`, {
      arrays: [arr(prices, { label: 'prices', indexBase: 0 })],
    }, {
      vars: vars(['sold', fmtHold(sold)], ['rest', rest], ['答え', ans, 'done']),
      detail: '最終日に株を持ったまま終えるのは損なので、sold と rest の大きい方が答え。',
    });

    return t.done(String(ans));
  },
  cases: [
    { label: '基本', input: '1, 2, 3, 0, 2', expect: '3' },
    { label: '頻繁に売買', input: '1,2,3,0,2', expect: '3' },
    { label: '上昇のみ', input: '1,2,3,4,5', expect: '4' },
    { label: '下落のみ', input: '5,4,3,2,1', expect: '0' },
  ],
  related: ['best-time-to-buy-and-sell-stock', 'house-robber', 'climb-stairs'],
};
