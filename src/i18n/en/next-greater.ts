import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the next-greater lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Next Greater Element",
  "summary": "Scan from right to left and use a monotonic decreasing stack to find the \"next greater value\". The answer for a popped element is determined at that moment.",
  "pattern": "Monotonic Stack",
  "problem": "For each element in an array, find the first value to its right that is greater. If none exists, return -1. The input is a comma-separated list of integers. The output is a comma-separated list of integers.",
  "inputSpec": "Enter a comma-separated list of integers. Example: 2, 1, 2, 4, 3",
  "outputSpec": "For each element, return the first greater value to its right. If there is none, return -1, separated by commas. Example: 4, 2, 4, -1, -1",
  "constraints": [
    "1 ≤ array length ≤ 10^4",
    "−10^9 ≤ nums[i] ≤ 10^9 (examples in this lesson use small integers)"
  ],
  "applicability": [
    "You want to efficiently find the first element on the right that satisfies a condition.",
    "Cases where elements pushed onto the stack can keep a monotonic property (values in descending order).",
    "Problems where the answer is determined the moment an element is popped."
  ],
  "counterexamples": [
    "If you want the first greater element on the left, you need to change the scan direction or the condition.",
    "If you want the next greater element in a circular array, you need a trick such as scanning the array twice."
  ],
  "insight": "The stack keeps indices whose answers are not yet decided, in descending order of values. When a new nums[i] arrives, if the value at the stack top < nums[i], then the next greater element for that top is nums[i]. Pop repeatedly, then push i. The stack layer displays indices and values.",
  "pitfalls": [
    "Push indices onto the stack, not values, so you can refer to nums[index] later.",
    "If you use \"<=\" in the while condition, the handling of equal values changes the problem (this problem asks for a value \"greater than\", so use \"<\").",
    "Elements that reach the right end without finding an answer remain -1."
  ],
  "tags": [
    "Monotonic Stack",
    "Stack",
    "Next Element"
  ],
  "presets": [
    "Basic",
    "Increasing",
    "Decreasing",
    "Example"
  ],
  "cases": [
    "Basic",
    "Increasing",
    "Decreasing",
    "Same values",
    "Example 2"
  ],
  "complexityNote": "Each element is pushed at most once and popped at most once.",
  "bruteForceName": "Linear scan to the right for each element",
  "bruteForce": "For each i, look at j=i+1..n-1 and find the first greater value. It is slow when the array is long.",
  "steps": {
    "結果配列を -1 で初期化し、単調減少スタックを空にする。スタックには添字を入れる。": "Initialize the result array with -1 and make the monotonic decreasing stack empty. The stack holds indices.",
    "i=0 で nums[0]=2 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=0, look at nums[0]=2. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=0（値=2）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=0 (value=2) onto the stack. It is now waiting for a greater element from the right.",
    "i=1 で nums[1]=1 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=1, look at nums[1]=1. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=1（値=1）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=1 (value=1) onto the stack. It is now waiting for a greater element from the right.",
    "i=2 で nums[2]=2 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=2, look at nums[2]=2. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "スタックから idx=1（値=1）を取り出す。nums[2]=2 が次に大きい要素なので result[1] = 2。": "Pop idx=1 (value=1) from the stack. nums[2]=2 is the next greater element, so result[1] = 2.",
    "i=2（値=2）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=2 (value=2) onto the stack. It is now waiting for a greater element from the right.",
    "i=3 で nums[3]=4 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=3, look at nums[3]=4. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "スタックから idx=2（値=2）を取り出す。nums[3]=4 が次に大きい要素なので result[2] = 4。": "Pop idx=2 (value=2) from the stack. nums[3]=4 is the next greater element, so result[2] = 4.",
    "スタックから idx=0（値=2）を取り出す。nums[3]=4 が次に大きい要素なので result[0] = 4。": "Pop idx=0 (value=2) from the stack. nums[3]=4 is the next greater element, so result[0] = 4.",
    "i=3（値=4）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=3 (value=4) onto the stack. It is now waiting for a greater element from the right.",
    "i=4 で nums[4]=3 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=4, look at nums[4]=3. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=4（値=3）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=4 (value=3) onto the stack. It is now waiting for a greater element from the right.",
    "走査が終わった。スタックに残った添字は右側により大きい要素が無いので result は -1 のまま。": "The scan is finished. Indices remaining on the stack have no greater element to the right, so their result stays -1.",
    "i=0 で nums[0]=1 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=0, look at nums[0]=1. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=0（値=1）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=0 (value=1) onto the stack. It is now waiting for a greater element from the right.",
    "i=1 で nums[1]=2 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=1, look at nums[1]=2. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "スタックから idx=0（値=1）を取り出す。nums[1]=2 が次に大きい要素なので result[0] = 2。": "Pop idx=0 (value=1) from the stack. nums[1]=2 is the next greater element, so result[0] = 2.",
    "i=1（値=2）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=1 (value=2) onto the stack. It is now waiting for a greater element from the right.",
    "i=2 で nums[2]=3 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=2, look at nums[2]=3. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "スタックから idx=1（値=2）を取り出す。nums[2]=3 が次に大きい要素なので result[1] = 3。": "Pop idx=1 (value=2) from the stack. nums[2]=3 is the next greater element, so result[1] = 3.",
    "i=2（値=3）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=2 (value=3) onto the stack. It is now waiting for a greater element from the right.",
    "スタックから idx=2（値=3）を取り出す。nums[3]=4 が次に大きい要素なので result[2] = 4。": "Pop idx=2 (value=3) from the stack. nums[3]=4 is the next greater element, so result[2] = 4.",
    "i=0 で nums[0]=4 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=0, look at nums[0]=4. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=0（値=4）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=0 (value=4) onto the stack. It is now waiting for a greater element from the right.",
    "i=1 で nums[1]=3 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=1, look at nums[1]=3. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=1（値=3）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=1 (value=3) onto the stack. It is now waiting for a greater element from the right.",
    "i=3 で nums[3]=1 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=3, look at nums[3]=1. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=3（値=1）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=3 (value=1) onto the stack. It is now waiting for a greater element from the right.",
    "i=0 で nums[0]=5 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=0, look at nums[0]=5. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=0（値=5）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=0 (value=5) onto the stack. It is now waiting for a greater element from the right.",
    "i=1 で nums[1]=5 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=1, look at nums[1]=5. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=1（値=5）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=1 (value=5) onto the stack. It is now waiting for a greater element from the right.",
    "i=2 で nums[2]=5 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=2, look at nums[2]=5. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=2（値=5）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=2 (value=5) onto the stack. It is now waiting for a greater element from the right.",
    "i=3 で nums[3]=5 を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。": "At i=3, look at nums[3]=5. While the stack top is smaller than nums[i], its next greater element is nums[i].",
    "i=3（値=5）をスタックに積む。右から来た大きい要素を待つ状態になる。": "Push i=3 (value=5) onto the stack. It is now waiting for a greater element from the right.",
    "スタックから idx=0（値=1）を取り出す。nums[1]=3 が次に大きい要素なので result[0] = 3。": "Pop idx=0 (value=1) from the stack. nums[1]=3 is the next greater element, so result[0] = 3.",
    "スタックから idx=1（値=3）を取り出す。nums[3]=4 が次に大きい要素なので result[1] = 4。": "Pop idx=1 (value=3) from the stack. nums[3]=4 is the next greater element, so result[1] = 4."
  },
  "details": {
    "while 条件: nums[1]=1 < 2 なら継続": "while condition: continue if nums[1]=1 < 2",
    "while 条件: nums[2]=2 < 4 なら継続": "while condition: continue if nums[2]=2 < 4",
    "while 条件: nums[0]=2 < 4 なら継続": "while condition: continue if nums[0]=2 < 4",
    "while 条件: nums[0]=1 < 2 なら継続": "while condition: continue if nums[0]=1 < 2",
    "while 条件: nums[1]=2 < 3 なら継続": "while condition: continue if nums[1]=2 < 3",
    "while 条件: nums[2]=3 < 4 なら継続": "while condition: continue if nums[2]=3 < 4",
    "while 条件: nums[0]=1 < 3 なら継続": "while condition: continue if nums[0]=1 < 3",
    "while 条件: nums[1]=3 < 4 なら継続": "while condition: continue if nums[1]=3 < 4"
  }
}
