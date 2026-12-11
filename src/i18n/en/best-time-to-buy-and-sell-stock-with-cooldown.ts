import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: 'Best Time to Buy and Sell Stock with Cooldown',
  summary: 'You can buy and sell a stock as many times as you like, but after you sell you cannot buy the next day (cooldown). Track three states—holding, just sold, and rest—and use DP to update them to find the maximum profit.',
  pattern: 'State-machine DP (hold / sold / rest)',
  problem: 'You are given an array of stock prices `prices`, where `prices[i]` is the price on day i. You may complete as many transactions as you like, but you can hold at most one share at a time. After you sell a share, you cannot buy again the next day (cooldown). Return the maximum profit you can achieve.',
  inputSpec: 'A comma-separated list of integers (each element is the stock price on that day). Example: `1,2,3,0,2`',
  outputSpec: 'Return the maximum profit as an integer.',
  constraints: [
    '1 <= prices.length <= 5000 (visualization input is limited to 20 elements)',
    '0 <= prices[i] <= 1000'
  ],
  applicability: [
    'When constraints on trading (cooldown, fees, etc.) make “when you can buy” depend on state.',
    'When each day’s actions can be compressed into a few states (e.g., holding / not holding).'
  ],
  counterexamples: [
    'If there is no cooldown and trades are unlimited, a greedy method that sums every upward move runs in O(n).',
    'If you may trade only once, it is enough to scan for the minimum price seen so far (Best Time to Buy and Sell Stock).'
  ],
  insight: 'Split the state at the end of each day into three: `hold` = maximum profit while holding a stock, `sold` = maximum profit if you sold today (tomorrow is cooldown), `rest` = maximum profit while not holding and free to buy. Tomorrow’s `rest` is influenced only from `sold`, so the cooldown is expressed naturally.',
  pitfalls: [
    'If you do not save `prevSold` before updating `sold`, the `rest` update can mix in today’s sell information.',
    'Initialize `hold` to -∞ (you have bought nothing yet). Setting it to 0 would mean “holding for free.”',
    '“Cannot buy the day after a sell” is expressed by updating `rest` from `prevSold` (do not set `rest` from `sold` on the same day).'
  ],
  tags: [
    'dp',
    'state-machine',
    'stock'
  ],
  presets: [
    'basic',
    'upward only',
    'single day'
  ],
  cases: [
    'basic',
    'frequent trades',
    'upward only',
    'downward only'
  ],
  complexityNote: 'n is the number of days. Only 3 variables need to be carried between days.',
  bruteForceName: 'Enumerate all buy/sell timings',
  bruteForce: 'If you branch over buy / sell / do nothing each day, the number of cases grows exponentially. With memoization you can reduce it to the number of states.',
  steps: {
    "hold=-∞, sold=0, rest=0 で初期化する。まだ何も持っていない。": "Initialize `hold=-∞`, `sold=0`, `rest=0`. You are not holding anything yet.",
    "1 日目（price=1）: 今日売るなら sold = hold + price = -∞ + 1 = -∞。": "Day 1 (price=1): if you sell today, `sold = hold + price = -∞ + 1 = -∞`.",
    "hold = max(-∞, rest-price=0-1=-1) = -1、rest = max(0, prevSold=0) = 0。": "`hold = max(-∞, rest-price=0-1=-1) = -1`, `rest = max(0, prevSold=0) = 0`.",
    "2 日目（price=2）: 今日売るなら sold = hold + price = -1 + 2 = 1。": "Day 2 (price=2): if you sell today, `sold = hold + price = -1 + 2 = 1`.",
    "hold = max(-1, rest-price=0-2=-2) = -1、rest = max(0, prevSold=-Infinity) = 0。": "`hold = max(-1, rest-price=0-2=-2) = -1`, `rest = max(0, prevSold=-Infinity) = 0`.",
    "3 日目（price=3）: 今日売るなら sold = hold + price = -1 + 3 = 2。": "Day 3 (price=3): if you sell today, `sold = hold + price = -1 + 3 = 2`.",
    "hold = max(-1, rest-price=0-3=-3) = -1、rest = max(0, prevSold=1) = 1。": "`hold = max(-1, rest-price=0-3=-3) = -1`, `rest = max(0, prevSold=1) = 1`.",
    "4 日目（price=0）: 今日売るなら sold = hold + price = -1 + 0 = -1。": "Day 4 (price=0): if you sell today, `sold = hold + price = -1 + 0 = -1`.",
    "hold = max(-1, rest-price=1-0=1) = 1、rest = max(1, prevSold=2) = 2。": "`hold = max(-1, rest-price=1-0=1) = 1`, `rest = max(1, prevSold=2) = 2`.",
    "5 日目（price=2）: 今日売るなら sold = hold + price = 1 + 2 = 3。": "Day 5 (price=2): if you sell today, `sold = hold + price = 1 + 2 = 3`.",
    "hold = max(1, rest-price=2-2=0) = 1、rest = max(2, prevSold=-1) = 2。": "`hold = max(1, rest-price=2-2=0) = 1`, `rest = max(2, prevSold=-1) = 2`.",
    "最後に max(sold=3, rest=2) = 3 を返す。": "Finally return `max(sold=3, rest=2) = 3`.",
    "4 日目（price=4）: 今日売るなら sold = hold + price = -1 + 4 = 3。": "Day 4 (price=4): if you sell today, `sold = hold + price = -1 + 4 = 3`.",
    "hold = max(-1, rest-price=1-4=-3) = -1、rest = max(1, prevSold=2) = 2。": "`hold = max(-1, rest-price=1-4=-3) = -1`, `rest = max(1, prevSold=2) = 2`.",
    "5 日目（price=5）: 今日売るなら sold = hold + price = -1 + 5 = 4。": "Day 5 (price=5): if you sell today, `sold = hold + price = -1 + 5 = 4`.",
    "hold = max(-1, rest-price=2-5=-3) = -1、rest = max(2, prevSold=3) = 3。": "`hold = max(-1, rest-price=2-5=-3) = -1`, `rest = max(2, prevSold=3) = 3`.",
    "最後に max(sold=4, rest=3) = 4 を返す。": "Finally return `max(sold=4, rest=3) = 4`.",
    "1 日目（price=5）: 今日売るなら sold = hold + price = -∞ + 5 = -∞。": "Day 1 (price=5): if you sell today, `sold = hold + price = -∞ + 5 = -∞`.",
    "hold = max(-∞, rest-price=0-5=-5) = -5、rest = max(0, prevSold=0) = 0。": "`hold = max(-∞, rest-price=0-5=-5) = -5`, `rest = max(0, prevSold=0) = 0`.",
    "最後に max(sold=-∞, rest=0) = 0 を返す。": "Finally return `max(sold=-∞, rest=0) = 0`.",
    "2 日目（price=4）: 今日売るなら sold = hold + price = -5 + 4 = -1。": "Day 2 (price=4): if you sell today, `sold = hold + price = -5 + 4 = -1`.",
    "hold = max(-5, rest-price=0-4=-4) = -4、rest = max(0, prevSold=-Infinity) = 0。": "`hold = max(-5, rest-price=0-4=-4) = -4`, `rest = max(0, prevSold=-Infinity) = 0`.",
    "3 日目（price=3）: 今日売るなら sold = hold + price = -4 + 3 = -1。": "Day 3 (price=3): if you sell today, `sold = hold + price = -4 + 3 = -1`.",
    "hold = max(-4, rest-price=0-3=-3) = -3、rest = max(0, prevSold=-1) = 0。": "`hold = max(-4, rest-price=0-3=-3) = -3`, `rest = max(0, prevSold=-1) = 0`.",
    "4 日目（price=2）: 今日売るなら sold = hold + price = -3 + 2 = -1。": "Day 4 (price=2): if you sell today, `sold = hold + price = -3 + 2 = -1`.",
    "hold = max(-3, rest-price=0-2=-2) = -2、rest = max(0, prevSold=-1) = 0。": "`hold = max(-3, rest-price=0-2=-2) = -2`, `rest = max(0, prevSold=-1) = 0`.",
    "5 日目（price=1）: 今日売るなら sold = hold + price = -2 + 1 = -1。": "Day 5 (price=1): if you sell today, `sold = hold + price = -2 + 1 = -1`.",
    "hold = max(-2, rest-price=0-1=-1) = -1、rest = max(0, prevSold=-1) = 0。": "`hold = max(-2, rest-price=0-1=-1) = -1`, `rest = max(0, prevSold=-1) = 0`.",
    "最後に max(sold=-1, rest=0) = 0 を返す。": "Finally return `max(sold=-1, rest=0) = 0`."
  },
  details: {
    "持っていた株を今日売る（売った翌日はクールダウン）。prevSold は更新前の sold を退避した値。": "Sell the stock you are holding today (the day after selling is cooldown). `prevSold` is the value of `sold` saved before the update.",
    "今日買う（rest から遷移）方が良い。昨日売った場合は今日がクールダウン。": "It is better to buy today (transitioning from `rest`). If you sold yesterday, today is cooldown.",
    "持ち続ける方が良く、休み状態も prevSold で更新判定する。": "It is better to keep holding, and the rest state is also decided using `prevSold`.",
    "最終日に株を持ったまま終えるのは損なので、sold と rest の大きい方が答え。": "Ending the last day still holding a stock is a loss, so the answer is the larger of `sold` and `rest`."
  }
};
