import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Min Stack",
  summary:
    "Keep a minStack synchronized with the value stack so the minimum at each push point can be obtained in O(1).",
  pattern: "Auxiliary Stack",
  problem:
    "Design a stack that supports push/pop/top/getMin in O(1). getMin returns the minimum value currently in the stack.",
  inputSpec:
    "One operation per line: push X / pop / top / getMin. Output the return values of top and getMin in order.",
  outputSpec: "Return the results of top/getMin separated by commas.",
  constraints: [
    "Number of operations is 1..10^4",
    "Values are integers",
    "pop/top/getMin are not called on an empty stack",
  ],
  applicability: [
    "You need minimum-value queries in addition to normal stack operations.",
    "You can synchronize information at the moment each element is pushed/popped.",
  ],
  counterexamples: [
    "If you need deletion at arbitrary positions, a simple auxiliary stack is not enough.",
    "If you need a different statistic such as the median instead of the minimum, you need a different data structure.",
  ],
  insight:
    "The minimum at each depth is \"the min at the time that element was included\". If you push the current min onto minStack at the same time as the value stack, popping restores the past min.",
  pitfalls: [
    "Forgetting to update minStack on push breaks the minimum after pop.",
    "pop/top/getMin on an empty stack are undefined, so they are not treated as input.",
  ],
  tags: ["stack", "design"],
  presets: ["Basic", "Negative numbers"],
  cases: ["Basic", "Negative numbers", "Minimum update"],
  complexityNote: "The minStack grows to the same length as the value stack.",
  bruteForceName: "Scan the whole stack on each getMin",
  bruteForce:
    "Keep only values in the stack and scan all elements every time the minimum is requested.",
  steps: {
    "空のスタックと補助 minStack を用意する。minStack の先頭は現在の最小値。":
      "Prepare an empty stack and an auxiliary minStack. The top of minStack is the current minimum.",
    "push 5。minStack には min(現在min, 5) = 5 を積む。":
      "push 5. Push min(current min, 5) = 5 onto minStack.",
    "push 3。minStack には min(現在min, 3) = 3 を積む。":
      "push 3. Push min(current min, 3) = 3 onto minStack.",
    "push 7。minStack には min(現在min, 7) = 3 を積む。":
      "push 7. Push min(current min, 7) = 3 onto minStack.",
    "getMin -> 3。minStack の先頭が現在の最小値。":
      "getMin -> 3. The top of minStack is the current minimum.",
    "pop -> 7。minStack も同時に pop（3 を取り除く）。":
      "pop -> 7. Pop minStack at the same time (removing 3).",
    "top -> 3。スタックは変更しない。":
      "top -> 3. The stack is not modified.",
    "全操作完了。出力は [3, 3, 3]。":
      "All operations complete. Output is [3, 3, 3].",
    "push -2。minStack には min(現在min, -2) = -2 を積む。":
      "push -2. Push min(current min, -2) = -2 onto minStack.",
    "push 0。minStack には min(現在min, 0) = -2 を積む。":
      "push 0. Push min(current min, 0) = -2 onto minStack.",
    "push -3。minStack には min(現在min, -3) = -3 を積む。":
      "push -3. Push min(current min, -3) = -3 onto minStack.",
    "getMin -> -3。minStack の先頭が現在の最小値。":
      "getMin -> -3. The top of minStack is the current minimum.",
    "pop -> -3。minStack も同時に pop（-3 を取り除く）。":
      "pop -> -3. Pop minStack at the same time (removing -3).",
    "top -> 0。スタックは変更しない。":
      "top -> 0. The stack is not modified.",
    "getMin -> -2。minStack の先頭が現在の最小値。":
      "getMin -> -2. The top of minStack is the current minimum.",
    "全操作完了。出力は [-3, 0, -2]。":
      "All operations complete. Output is [-3, 0, -2].",
    "push 2。minStack には min(現在min, 2) = 2 を積む。":
      "push 2. Push min(current min, 2) = 2 onto minStack.",
    "push 1。minStack には min(現在min, 1) = 1 を積む。":
      "push 1. Push min(current min, 1) = 1 onto minStack.",
    "getMin -> 1。minStack の先頭が現在の最小値。":
      "getMin -> 1. The top of minStack is the current minimum.",
    "pop -> 1。minStack も同時に pop（1 を取り除く）。":
      "pop -> 1. Pop minStack at the same time (removing 1).",
    "getMin -> 2。minStack の先頭が現在の最小値。":
      "getMin -> 2. The top of minStack is the current minimum.",
    "top -> 2。スタックは変更しない。":
      "top -> 2. The stack is not modified.",
    "全操作完了。出力は [1, 2, 2]。":
      "All operations complete. Output is [1, 2, 2].",
  },
  details: {},
};

