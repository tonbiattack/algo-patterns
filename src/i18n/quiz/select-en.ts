import type { QuizItem } from '../../data/quiz'

/** 解法選択クイズの問題バンク（英語）。キーは `QUIZ` の id。 */
export const SELECT_QUIZ_EN: Record<
  string,
  Pick<QuizItem, 'prompt' | 'clues' | 'options' | 'explanation'> &
    Partial<Pick<QuizItem, 'alternative' | 'alsoValidNote'>>
> = {
  'sorted-pair': {
    prompt:
      'You are given an integer array a sorted in ascending order and a target t. Return one pair of indices with a[i] + a[j] = t. The array length is at most 200,000.',
    clues: ['The array is sorted', 'Sum equals target', 'n ≤ 200,000'],
    options: [
      'Brute force (nested loops)',
      'Two pointers closing in from both ends',
      'Put every element in a Map',
      'Binary search for each element',
    ],
    explanation:
      'Because the array is sorted, looking at the smallest and largest sums tells you which side to move: if the sum is too large, lower the right end; if too small, raise the left end. That discards candidates in one direction and runs in O(n) with almost no extra memory.',
    alternative:
      'If the array were unsorted, a value-to-index Map (O(n)) or binary search per element (O(n log n)) could also be correct. Choose based on the constraints and the cost of preprocessing.',
    alsoValidNote:
      'Storing values in a Map and looking up the complement is also correct in O(n). The time is the same, but extra memory becomes O(n).',
  },
  'fixed-window': {
    prompt:
      'You are given an integer array and an integer k. Find the contiguous subarray of exactly length k whose element sum is largest.',
    clues: ['Contiguous', 'Fixed length', 'Comparing sums'],
    options: [
      'Enumerate every subarray',
      'Slide a window of length k',
      'Build only the prefix-sum array',
      'Binary search for the maximum',
    ],
    explanation:
      'With a fixed length, moving the window one place to the right only subtracts the element leaving and adds the one entering. Each position costs O(1), so the whole scan is O(n).',
    alternative:
      'Building prefix sums and subtracting each range sum in O(1) is also correct in O(n). But if the window length were not fixed, plain prefix-sum subtraction alone would not optimize the problem.',
  },
  'bfs-grid': {
    prompt:
      'You are given a grid maze (walkable and blocked cells) plus a start and a goal. Moving one cell up, down, left or right at a time, find the minimum number of moves.',
    clues: ['Every edge has weight 1', 'Shortest distance', 'Grid graph'],
    options: [
      'Depth-first search (DFS)',
      'Breadth-first search (BFS)',
      "Dijkstra's algorithm",
      'Union Find',
    ],
    explanation:
      'For unweighted graphs, BFS is correct: it expands vertices layer by layer at equal distance from the start, so the first layer that reaches the goal gives the minimum move count.',
    alternative:
      "Dijkstra's algorithm also produces the answer, but with unit weights a priority queue is overkill. DFS does not guarantee shortest paths.",
  },
  topo: {
    prompt:
      'You are given many dependencies of the form "to take course A you must first take B and C". Find one valid order for taking the courses. If the dependencies contain a cycle, report that.',
    clues: ['Directed dependencies', 'Deciding an order', 'Cycle detection required'],
    options: [
      'Count connected components in an undirected graph',
      'Topological sort (Kahn algorithm)',
      'Minimum spanning tree',
      'Binary search',
    ],
    explanation:
      'Repeatedly take a vertex with in-degree 0 and remove its outgoing edges. If every vertex is removed there is no cycle; if some remain there is one. O(V+E).',
    alternative:
      'A DFS postorder also yields a topological order. Detect cycles by looking for an edge back into a gray (in-progress) vertex.',
  },
  'binary-answer': {
    prompt:
      'You want to cut a board of length n into k sticks while maximizing the minimum stick length. Whether a candidate length works can be checked in O(n).',
    clues: ['Direct answer is hard', 'Feasibility is easy', 'Monotone'],
    options: [
      'Try every length one by one',
      'Binary search over the answer range',
      'Dynamic programming',
      'Greedy cutting from the front',
    ],
    explanation:
      '"Can we get k sticks of length x?" is monotone: smaller x always works. Binary searching the feasibility check finds the optimum in O(n log(max)).',
    alternative:
      'Brute force is also correct for small constraints. If monotonicity breaks (the check can mix true and false), binary search cannot be used.',
  },
  'prefix-map': {
    prompt:
      'You are given an integer array (which may contain negatives) and an integer k. Count the contiguous subarrays whose sum is exactly k.',
    clues: ['Contiguous subarrays', 'Negatives allowed', 'Counting'],
    options: [
      'Grow and shrink a sliding window',
      'Count earlier prefix sums with a Map',
      'Brute force',
      'Sort, then use two pointers',
    ],
    explanation:
      'For prefix sums S, we want to count i with S[j] − S[i] = k. As j advances, look up how many times S[j] − k has appeared; that is O(n) and works with negatives too.',
    alternative:
      'If all values were non-negative, a sliding window would also be O(n). With negatives the window sum does not decrease monotonically, so that approach breaks.',
  },
  'next-greater': {
    prompt:
      'For each element of an array, find the first larger value to its right. Use −1 when none exists.',
    clues: ['Nearest to the right', 'Chain of comparisons', 'O(n) preferred'],
    options: [
      'Scan right from each element',
      'Monotonically decreasing stack',
      'Sort, then binary search',
      'Union Find',
    ],
    explanation:
      'Push indices whose answer is not settled yet. When a new value is larger than the stack top, that value is the answer for those tops. Each element is pushed and popped at most once.',
    alternative:
      'Scanning from the right while keeping the next larger candidate also works. The O(n²) brute force is correct but slow.',
  },
  'merge-intervals': {
    prompt:
      'You are given a list of closed intervals. Merge every overlapping pair so the result contains no overlaps.',
    clues: ['A set of intervals', 'Merging overlaps', 'Order does not matter'],
    options: [
      'Compare every pair of intervals',
      'Sort by start time, then merge from the left',
      'Sort by end time and greedily pick',
      'Represent intervals as bitmasks',
    ],
    explanation:
      'Sorting by start time makes overlapping intervals adjacent. Compare the current merged interval with the next one and extend its end while they overlap. O(n log n).',
    alternative:
      'Sorting by end time and picking greedily solves a different problem: choosing the maximum number of non-overlapping intervals. Different goal, different answer.',
  },
  subsets: {
    prompt:
      'Enumerate every subset of n distinct elements. n is at most 15.',
    clues: ['Enumerate all', 'n is small', 'A decision tree'],
    options: [
      'Dynamic programming',
      'Backtracking (take or skip)',
      'Binary search',
      'Breadth-first search',
    ],
    explanation:
      'Depth-first over the two choices "take" and "skip" for each element; the 2^n leaves are exactly the subsets. Undo the choice when backtracking.',
    alternative:
      'For n ≤ 20 or so, looping over bitmasks 0 to 2^n−1 is also concise. Choose based on recursion depth and how easy the order is to follow.',
  },
  knapsack: {
    prompt:
      'You have items with weight w_i and value v_i and a knapsack of capacity W. Each item can be taken at most once; maximize total value.',
    clues: ['Each item at most once', 'Capacity constraint', 'Maximize'],
    options: [
      'Fill with the highest value per weight first',
      'Update a 1-D DP over capacities in descending order',
      'Fill with the highest value first',
      'Binary search',
    ],
    explanation:
      'Let dp[c] be the best value for capacity c. For each item, update c from W down to w_i. Descending order is what prevents using the same item twice.',
    alternative:
      'A 2-D DP (items × capacity) gives the same answer. If you update ascending instead, you get the unbounded knapsack, so be careful.',
  },
  'xor-single': {
    prompt:
      'In an integer array exactly one value appears an odd number of times (once) and every other value appears an even number of times. Find it using O(1) extra memory.',
    clues: ['Exactly one odd count', 'Almost no extra memory', 'XOR'],
    options: [
      'Count frequencies in a Map',
      'XOR all elements together',
      'Sort and compare neighbours',
      'Binary search',
    ],
    explanation:
      'XOR cancels equal pairs (a ^ a = 0, a ^ 0 = a). XOR-ing every element removes the even-count values and leaves the odd-count one.',
    alternative:
      'Counting frequencies with a Map is correct but uses O(n) memory. Sorting is O(n log n) with small extra memory, but slower.',
  },
  'median-stream': {
    prompt:
      'Numbers arrive one at a time. After each insertion, report the median of all numbers seen so far.',
    clues: ['Online insertions', 'Median', 'One query per insertion'],
    options: [
      'Re-sort every time',
      'Keep a max-heap and a min-heap',
      'Union Find',
      'Prefix sums',
    ],
    explanation:
      'Keep the lower half in a max-heap and the upper half in a min-heap, with sizes differing by at most one. The median is read from the two tops in O(1), and insertion is O(log n).',
    alternative:
      'Re-sorting is correct but costs O(n log n) each time. For small element counts and few queries, that is practical enough.',
  },
  'product-except-self': {
    prompt:
      'For an integer array nums, return for each index i the product of all elements except nums[i]. Division is not allowed.',
    clues: ['Product of everything else', 'No division', 'May contain zeros'],
    options: [
      'Compute the total product and divide per element',
      'Multiply a left prefix product by a right suffix product',
      'Recompute the rest for each position',
      'Sort, then multiply',
    ],
    explanation:
      'A left-to-right pass stores the product of elements left of i; a right-to-left pass multiplies in the product of elements right of i. No division, so zeros cause no trouble. O(n).',
    alternative:
      'Recomputing the rest per position is correct but O(n²). Dividing the total product breaks as soon as there is a zero: every other position becomes 0.',
  },
  'valid-parentheses': {
    prompt:
      'Determine whether a string made of ()[]{} is a correctly matched bracket sequence.',
    clues: ['Nesting', 'Last in, first out', 'Closing order'],
    options: [
      'Count each bracket type',
      'Push opening brackets on a stack and match closings',
      'Split the string recursively in half',
      'Sort the string and compare',
    ],
    explanation:
      'The correct match for a closing bracket is the most recent opening bracket that is still open. Push openings, and on a closing check the top type. The sequence is valid if the stack ends empty.',
    alternative:
      'Counting alone misses crossings such as "([)]". With a single bracket type and no nesting requirements, a depth counter would suffice.',
  },
  'coin-change': {
    prompt:
      'You are given coin denominations and an amount. Find the fewest coins that make exactly the amount, or -1 if impossible.',
    clues: ['Fewest coins', 'Unlimited supply', 'Exact amount'],
    options: [
      'Greedily take the largest coin first',
      'Fill dp[a] = min(dp[a − coin] + 1) in ascending amount order',
      'Binary search the amount',
      'Combine coins with XOR',
    ],
    explanation:
      'If the last coin used for amount a is c, the rest needs the fewest coins for a−c. Compare dp[a−c] + 1 over all coins and take the smallest. Filling amounts in ascending order means every lookup is already final.',
    alternative:
      'Greedy largest-first fails when coins are 1, 3, 4 and the amount is 6: it picks 4+1+1 (three coins) instead of 3+3 (two). Greedy is optimal only for special coin systems.',
  },
}
