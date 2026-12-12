import type { ConditionKey } from '../data/diagnose';

/** English labels and hints for the diagnose form. */
export const QUESTION_EN: Record<ConditionKey, { label: string; hint: string }> = {
  structure: { label: 'Shape of the data', hint: 'How the input is given' },
  size: { label: 'Input size', hint: 'Rough is fine; boundaries depend on the environment' },
  sorted: { label: 'Is it sorted?', hint: 'Decides whether binary search or two pointers apply' },
  contiguous: { label: 'Does it involve a contiguous range?', hint: 'Are you cutting out a subarray or a substring?' },
  negative: { label: 'Does it contain negative numbers?', hint: 'Decides whether a range-sum window can widen and shrink' },
  weighted: { label: 'Do edges or moves have weights?', hint: 'Decides BFS versus Dijkstra' },
  goal: { label: 'What are you looking for?', hint: 'Existence, count, optimisation, enumeration, path' },
};

export const OPTION_EN: Record<ConditionKey, Record<string, string>> = {
  structure: {
    array: 'Array / string',
    grid: '2-D table / grid',
    graph: 'Graph (vertices and edges)',
    tree: 'Tree',
    intervals: 'Set of intervals',
    'linked-list': 'Linked list',
    number: 'A single integer',
  },
  size: {
    tiny: 'Small (20 or fewer)',
    medium: 'Medium (hundreds to thousands)',
    large: 'Large (100,000 or more)',
  },
  sorted: { yes: 'Sorted', no: 'Not sorted' },
  contiguous: { yes: 'Contiguous', no: 'Need not be contiguous' },
  negative: { yes: 'Contains negatives', no: 'No negatives (all ≥ 0)' },
  weighted: { yes: 'Weighted', no: 'Unweighted (all equal)' },
  goal: {
    exist: 'Whether it exists / find one',
    count: 'Count them',
    optimize: 'Maximise or minimise',
    enumerate: 'List all of them',
    path: 'Path / connectivity',
  },
};

/** English text for the rule cards, keyed by rule id. */
export const RULE_EN: Record<string, { technique: string; when: string; reason: string; counterexample?: string }> = {
  'hash-map': {
    technique: 'Hash map for complements and counts',
    when: 'Scan the array once and ask how each element relates to values seen before',
    reason:
      'A lookup answers “has the partner already appeared?” in O(1), folding every pair comparison into one pass.',
  },
  'two-pointers': {
    technique: 'Two pointers closing in from both ends',
    when: 'Find pairs meeting a sum or difference condition in a sorted array',
    reason:
      'If the sum is too large, lower the right pointer; if too small, raise the left. Each step safely discards one candidate.',
    counterexample: 'Without sorting, moving one pointer gives no guarantee that the partner moves monotonically.',
  },
  'sliding-window': {
    technique: 'Sliding window',
    when: 'Track the sum, length or maximum of a contiguous range while widening and shrinking the window',
    reason: 'The ends of a valid range move monotonically, so each element is touched at most twice.',
    counterexample:
      'With negative numbers, widening the window can lower the sum, and the widen/shrink rule breaks down.',
  },
  'prefix-sum': {
    technique: 'Prefix sums (with a hash map when needed)',
    when: 'Answer many range-sum queries, including with negative numbers',
    reason: 'Splitting a range sum into the difference of two prefix sums makes each query O(1).',
    counterexample:
      'If elements also change, the prefix array must be rebuilt every time (this is where a Fenwick tree helps).',
  },
  'binary-search': {
    technique: 'Binary search (including binary search on the answer)',
    when: 'Search a sorted array, or narrow down the smallest value satisfying a monotone condition',
    reason: 'Each comparison halves the candidates, so doubling n adds one comparison.',
    counterexample: 'If monotonicity breaks, there is no basis for discarding half of the candidates.',
  },
  bfs: {
    technique: 'Breadth-first search (BFS)',
    when: 'Find shortest step counts or reachability in unweighted graphs and grids',
    reason: 'With equal edge weights, the order in the queue is the order of distance.',
    counterexample:
      'With weights, visiting nearest-first no longer holds, and the first path found may not be the shortest.',
  },
  dijkstra: {
    technique: 'Dijkstra with a priority queue',
    when: 'Shortest distances in a graph with non-negative weights',
    reason:
      'The nearest unsettled vertex cannot get any shorter, so finalise vertices in that order and expand from them.',
    counterexample:
      'A negative edge can make a later path shorter, revoking distances that were already settled.',
  },
  dfs: {
    technique: 'Depth-first search (DFS) / recursion',
    when: 'Walk a whole tree or graph, or count connected components',
    reason:
      'Follow one path to the end, then back up. Tracking visited vertices avoids processing the same one twice.',
  },
  backtracking: {
    technique: 'Backtracking (drawing the tree of choices)',
    when: 'Enumerate all combinations, permutations or partitions of a small input',
    reason:
      'Decide choose/skip one level at a time and step back at a dead end, covering every pattern without gaps.',
    counterexample:
      'Above 20 elements the number of combinations explodes. Consider DP unless enumeration itself is the goal.',
  },
  dp: {
    technique: 'Dynamic programming (folding states into a table)',
    when: 'The same subproblem keeps recurring and you need a maximum, minimum or count',
    reason: 'Storing the answer for each subproblem lets every computation happen only once.',
  },
  greedy: {
    technique: 'Greedy (interval scheduling and friends)',
    when: 'Problems where the locally best choice is also globally best, such as interval selection',
    reason: 'Choosing the interval that ends earliest leaves the widest set of remaining options.',
    counterexample: 'When the locally best choice turns out costly later, greedy does not reach the optimum.',
  },
  'top-k-heap': {
    technique: 'Heap keeping the top k',
    when: 'Only the top k items are wanted from a huge input',
    reason: 'Keeping a heap no larger than k avoids sorting everything.',
  },
  'union-find': {
    technique: 'Union-Find (connected components)',
    when: 'Decide connectivity while adding edges',
    reason: 'Rewriting only set representatives makes connectivity checks almost constant time.',
  },
  'monotonic-stack': {
    technique: 'Monotonic stack',
    when: 'Find the next greater or smaller element for each position',
    reason:
      'Push elements whose answer is still unknown and pop them once it is decided; each element enters and leaves once.',
    counterexample:
      'The condition refers to the next occurrence, not the previous one, so a single naive scan misses answers.',
  },
  'bitmask-dp': {
    technique: 'Bitmask DP (subsets as states)',
    when: 'Around 20 elements, with the set of visited elements as the state',
    reason:
      'One integer can encode which elements were used, so a set becomes a state in a table.',
    counterexample: 'At n = 25, 2ⁿ is 33 million; beyond about 20 it is impractical.',
  },
};

export const EXAMPLE_EN = [
  'Find pairs summing to target in a sorted array',
  'Fewest moves across a grid with obstacles',
  'Count contiguous ranges summing to k with negative numbers',
  'Enumerate every subset of a 20-element set',
];

export const NOTE_EN = [
  'When the array is sorted, the range is contiguous and negative numbers are present, widening/shrinking is not always decidable. Consider prefix sums together with a hash map.',
  'When the input is large and enumeration is the goal, the output itself becomes huge. Check whether counting or the top k is enough.',
  'Dijkstra cannot handle negative edges; Bellman-Ford or similar is needed.',
];
