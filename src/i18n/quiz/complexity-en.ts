/** 計算量クイズの問題バンク（英語）。キーは COMPLEXITY_QUIZ の id。 */
export interface ComplexityTranslation {
  premise: string
  choices: string[]
  explanation: string
  opsNote: string
}

export const COMPLEXITY_QUIZ_EN: Record<string, ComplexityTranslation> = {
  'sum-loop': {
    premise: "Let n be the length of array a. Each element is read once.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "We look at each element once from start to finish. The number of loop iterations is proportional to n.",
    opsNote: "For n = 1,000, that is 1,000 additions",
  },
  'pair-loop': {
    premise: "The inner loop runs from i + 1 up to (but not including) n.",
    choices: ["O(n)","O(n log n)","O(n^2)","O(2^n)"],
    explanation: "The number of comparisons is n(n-1)/2. The highest-order term is n^2.",
    opsNote: "For n = 1,000, that is about 499,500 comparisons",
  },
  'binary-search': {
    premise: "Array a is sorted in ascending order. Consider the worst case, including when the target is not found.",
    choices: ["O(1)","O(log n)","O(n)","O(n log n)"],
    explanation: "Each comparison cuts the candidates in half. The number of steps until only one candidate remains is log2 n.",
    opsNote: "For n = 1,000, that is about 10 comparisons",
  },
  'sort-then-scan': {
    premise: "Use a comparison sort. The scan runs only once.",
    choices: ["O(n)","O(n log n)","O(n^2)","O(n + log n)"],
    explanation: "The comparison sort is O(n log n) and the scan is O(n). The larger term dominates.",
    opsNote: "For n = 1,000, the sort does about 9,966 comparisons",
  },
  'hash-insert': {
    premise: "Assume hash collisions are rare on average (average case).",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "One insertion is O(1) on average, so n insertions are O(n) on average. In the worst case, performance can degrade depending on collisions.",
    opsNote: "For n = 1,000, that is 1,000 insertions",
  },
  'dynamic-array-push': {
    premise: "The array doubles its capacity when it runs out of space (reallocation). Consider the amortized cost per push over n pushes.",
    choices: ["O(1) (amortized)","O(log n)","O(n)","O(n^2)"],
    explanation: "Reallocation happens only at capacities 1, 2, 4, ..., so the total number of copied elements is less than 2n. Dividing by n pushes gives constant time per operation, so amortized O(1).",
    opsNote: "For n = 1,000, about 2,047 elements are copied in total",
  },
  'fib-naive': {
    premise: "No memoization. Called with argument k = n.",
    choices: ["O(n)","O(n log n)","O(n^2)","O(2^n)"],
    explanation: "The same subproblems are computed over and over. The number of calls grows as fast as the Fibonacci numbers.",
    opsNote: "For n = 30, about 1.3 million calls",
  },
  'fib-memo': {
    premise: "With memoization. Called with k = n.",
    choices: ["O(1)","O(log n)","O(n)","O(2^n)"],
    explanation: "Each subproblem is computed only once, and there are n states.",
    opsNote: "For n = 1,000, about 1,000 computations",
  },
  'bfs-list': {
    premise: "An adjacency list with n vertices and m edges. Each edge is visited once from each direction.",
    choices: ["O(n)","O(m)","O(n + m)","O(n * m)"],
    explanation: "Each vertex is visited once, and each edge is traversed a constant number of times.",
    opsNote: "With 1,000 vertices and 3,000 edges, about 4,000 checks",
  },
  'dijkstra-heap': {
    premise: "Binary heap. n vertices, m edges. No negative edges.",
    choices: ["O(n + m)","O((n + m) log n)","O(n^2)","O(n * m)"],
    explanation: "There are m relaxations, and each heap operation costs O(log n).",
    opsNote: "With n = 1,000 and m = 3,000, the log factor dominates",
  },
  'union-find': {
    premise: "Uses both path compression and union by rank. Consider the total cost of n union operations.",
    choices: ["O(1)","O(log n)","O(n α(n)) (effectively O(n))","O(n^2)"],
    explanation: "The inverse Ackermann function α(n) is practically constant. The total is n α(n).",
    opsNote: "For n = 1,000, α(n) is about 4",
  },
  'quicksort-worst': {
    premise: "Consider the worst-case input where the pivot is always the minimum (or maximum) value.",
    choices: ["O(n)","O(n log n)","O(n^2)","O(2^n)"],
    explanation: "The partition splits into 0 and n-1 elements, so a recursion of depth n copies n elements at each level.",
    opsNote: "For n = 1,000, about 500,500 operations",
  },
  'quicksort-avg': {
    premise: "The pivot is chosen uniformly at random. The input is arbitrary. Consider the average case.",
    choices: ["O(n)","O(n log n)","O(n^2)","O(n!)"],
    explanation: "On average the partition splits into roughly halves on both sides. The expected depth is log n.",
    opsNote: "For n = 1,000, about 9,966 operations",
  },
  'string-concat': {
    premise: "Strings are immutable, and += creates a new string each time.",
    choices: ["O(n)","O(n log n)","O(n^2)","O(2^n)"],
    explanation: "Each time you build the string up to the i-th character by creating a new string, so the total amount copied is 1+2+...+n.",
    opsNote: "n = 1,000 means copying about 500,500 characters",
  },
  'two-pointer': {
    premise: "Array a is sorted in ascending order. Includes the case where the target is not found.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "left and right move a total of at most n times.",
    opsNote: "n = 1,000 means the pointers move at most 1,000 times",
  },
  'subsets-enum': {
    premise: "n elements. Enumerate all subsets.",
    choices: ["O(n)","O(n^2)","O(2^n)","O(n!)"],
    explanation: "There are 2^n subsets. Checking each takes up to n steps, so O(n 2^n), but the dominant term is 2^n.",
    opsNote: "n = 20 gives about 1.04 million combinations",
  },
  'permutations-enum': {
    premise: "n elements. Enumerate all permutations.",
    choices: ["O(n^2)","O(2^n)","O(n log n)","O(n!)"],
    explanation: "There are n! permutations. Building each one takes n copies.",
    opsNote: "n = 8 gives 40,320 permutations",
  },
  'prefix-sum-build': {
    premise: "Array a has length n. Build the prefix sums once.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "Just add each element once.",
    opsNote: "n = 1,000 means 1,000 additions",
  },
  'sliding-window-max': {
    premise: "An array of length n with window width k. Each element is pushed into and popped from the deque at most once.",
    choices: ["O(n)","O(n log n)","O(n * k)","O(n^2)"],
    explanation: "Each index is pushed at most once and popped at most once, for a total of O(n).",
    opsNote: "n = 1,000 means fewer than 2,000 push/pop operations in total",
  },
  'array-copy-space': {
    premise: "Copy an array of length n. Working space other than input and output is constant.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "Allocate an output array of length n.",
    opsNote: "n = 1,000 means 1,000 slots",
  },
  'dfs-stack-space': {
    premise: "A tree that is a single chain (each node has only one child) with n nodes. Consider the recursion call stack.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "In a skewed tree the depth becomes n, so the call stack also grows to n levels.",
    opsNote: "n = 1,000 means a stack of 1,000 levels",
  },
  'hash-map-space': {
    premise: "There are n distinct words. Assume the storage cost per word does not depend on word length.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "It stores n keys and their values.",
    opsNote: "n = 1,000 means 1,000 entries",
  },
  'inplace-reverse-space': {
    premise: "Reverse the input array in place. No output array is created.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "Only two indices and a temporary variable. The input array itself is modified.",
    opsNote: "Only a constant amount of extra space",
  },
  'dp-table-space': {
    premise: "n items and capacity W. Keep the entire 2D DP table.",
    choices: ["O(n)","O(W)","O(n + W)","O(n * W)"],
    explanation: "The table has (n+1) × (W+1) cells.",
    opsNote: "n = 1,000 and W = 1,000 means 1 million cells",
  },
  'merge-sort-space': {
    premise: "Merge sort. Left and right halves are built with slice, and merge returns a new array.",
    choices: ["O(1)","O(log n)","O(n)","O(n log n)"],
    explanation: "Each recursion level creates arrays totaling n elements across calls, but at any time only O(n) is held.",
    opsNote: "n = 1,000 means about 1,000 elements of working space",
  },
  'memo-table-space': {
    premise: "Allocate an array of length n+1 for memoization.",
    choices: ["O(1)","O(log n)","O(n)","O(n^2)"],
    explanation: "It keeps n+1 cells.",
    opsNote: "n = 1,000 means 1,001 cells",
  },
}
