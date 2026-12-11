import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the best-time-to-buy-and-sell-stock lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Best Time to Buy and Sell Stock",
  "summary": "Scan from left to right while keeping the minimum price, and update the maximum profit from selling at the current point.",
  "pattern": "Scan while keeping the minimum price",
  "problem": "You are given an array of stock prices. If you may buy once and sell once later, return the maximum profit you can get. If no profit is possible, return 0.",
  "inputSpec": "Comma-separated integers (each element is a price). Example: 7,1,5,3,6,4",
  "outputSpec": "Return the maximum profit as an integer. Return 0 if no profit is possible.",
  "constraints": [
    "1 ≤ prices.length ≤ 10^5",
    "0 ≤ prices[i] ≤ 10^4"
  ],
  "applicability": [
    "The buy day must be before the sell day.",
    "Remembering only the past minimum is enough to evaluate each future candidate.",
    "You want the optimal answer in a single pass."
  ],
  "counterexamples": [
    "If multiple trades are allowed, it becomes a different greedy approach (accumulate upward slopes).",
    "If there are fees or a cooldown on trades, DP is needed."
  ],
  "insight": "If you sell on day i, the best buy day is the day with the minimum price in 0..i-1. So by updating minPrice while scanning and taking the maximum of price-minPrice, we get the answer.",
  "pitfalls": [
    "If you do not compute profit before updating minPrice, the implementation can easily allow same-day buy and sell (in this problem it is 0 so the result is the same, but the intent becomes blurry).",
    "When profit is negative, do not make the answer negative. Use 0 as the lower bound."
  ],
  "tags": [
    "array",
    "greedy",
    "one-pass"
  ],
  "presets": [
    "Basic",
    "Only falling",
    "Rising"
  ],
  "cases": [
    "Basic",
    "Only falling",
    "Rising"
  ],
  "complexityNote": "Keep only the minimum price and the maximum profit.",
  "bruteForceName": "Try every buy day and sell day",
  "bruteForce": "For each buy day, search all later sell days to find the maximum profit.",
  "steps": {
    "minPrice = prices[0] = 7。最小価格と最大利益を更新しながら走査する。": "minPrice = prices[0] = 7. Scan while updating the minimum price and maximum profit.",
    "i=1、price=1。まず minPrice=7 との差益を確認する。": "i=1, price=1. First check the profit against minPrice=7.",
    "profit=1-7=-6。最大利益 0 は更新しない。": "profit=1-7=-6. Do not update the maximum profit 0.",
    "price=1 が最小価格を更新。以降の売却候補はここから考える。": "price=1 updates the minimum price. Consider later sell candidates from here.",
    "i=2、price=5。まず minPrice=1 との差益を確認する。": "i=2, price=5. First check the profit against minPrice=1.",
    "profit=5-1=4 が最大利益を更新。買い=1、売り=2。": "profit=5-1=4 updates the maximum profit. buy=1, sell=2.",
    "i=3、price=3。まず minPrice=1 との差益を確認する。": "i=3, price=3. First check the profit against minPrice=1.",
    "profit=3-1=2。最大利益 4 は更新しない。": "profit=3-1=2. Do not update the maximum profit 4.",
    "i=4、price=6。まず minPrice=1 との差益を確認する。": "i=4, price=6. First check the profit against minPrice=1.",
    "profit=6-1=5 が最大利益を更新。買い=1、売り=4。": "profit=6-1=5 updates the maximum profit. buy=1, sell=4.",
    "i=5、price=4。まず minPrice=1 との差益を確認する。": "i=5, price=4. First check the profit against minPrice=1.",
    "profit=4-1=3。最大利益 5 は更新しない。": "profit=4-1=3. Do not update the maximum profit 5.",
    "走査完了。最大利益は 5（買い=1, 売り=4）。": "Scan complete. The maximum profit is 5 (buy=1, sell=4).",
    "i=1、price=6。まず minPrice=7 との差益を確認する。": "i=1, price=6. First check the profit against minPrice=7.",
    "profit=6-7=-1。最大利益 0 は更新しない。": "profit=6-7=-1. Do not update the maximum profit 0.",
    "price=6 が最小価格を更新。以降の売却候補はここから考える。": "price=6 updates the minimum price. Consider later sell candidates from here.",
    "i=2、price=4。まず minPrice=6 との差益を確認する。": "i=2, price=4. First check the profit against minPrice=6.",
    "profit=4-6=-2。最大利益 0 は更新しない。": "profit=4-6=-2. Do not update the maximum profit 0.",
    "price=4 が最小価格を更新。以降の売却候補はここから考える。": "price=4 updates the minimum price. Consider later sell candidates from here.",
    "i=3、price=3。まず minPrice=4 との差益を確認する。": "i=3, price=3. First check the profit against minPrice=4.",
    "profit=3-4=-1。最大利益 0 は更新しない。": "profit=3-4=-1. Do not update the maximum profit 0.",
    "price=3 が最小価格を更新。以降の売却候補はここから考える。": "price=3 updates the minimum price. Consider later sell candidates from here.",
    "i=4、price=1。まず minPrice=3 との差益を確認する。": "i=4, price=1. First check the profit against minPrice=3.",
    "profit=1-3=-2。最大利益 0 は更新しない。": "profit=1-3=-2. Do not update the maximum profit 0.",
    "走査完了。最大利益は 0（買い=0, 売り=0）。": "Scan complete. The maximum profit is 0 (buy=0, sell=0).",
    "minPrice = prices[0] = 1。最小価格と最大利益を更新しながら走査する。": "minPrice = prices[0] = 1. Scan while updating the minimum price and maximum profit.",
    "i=1、price=2。まず minPrice=1 との差益を確認する。": "i=1, price=2. First check the profit against minPrice=1.",
    "profit=2-1=1 が最大利益を更新。買い=0、売り=1。": "profit=2-1=1 updates the maximum profit. buy=0, sell=1.",
    "profit=5-1=4 が最大利益を更新。買い=0、売り=2。": "profit=5-1=4 updates the maximum profit. buy=0, sell=2.",
    "走査完了。最大利益は 4（買い=0, 売り=2）。": "Scan complete. The maximum profit is 4 (buy=0, sell=2)."
  },
  "details": {}
}
