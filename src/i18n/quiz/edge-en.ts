/** 境界値の図鑑の文言（英語）。 */
export interface EdgeTranslation {
  title: string
  why: string
  expected: string
  learn: string
}

export const EDGE_KINDS_EN: Record<string, string> = {
  'empty': "Empty input",
  'single': "Single element",
  'no-answer': "No answer",
  'duplicate': "Duplicates",
  'maximum': "Maximum limit",
  'broken': "Broken assumption",
}

export const EDGE_CASES_EN: Record<string, EdgeTranslation> = {
  'two-sum-empty': {"title":"Empty array with a target value","why":"Even with zero elements, the input shape is still valid. This tests loop initialization and how \"not found\" is returned.","expected":"Returns an empty result (not found) without throwing an exception.","learn":"Code that reads the first element unconditionally will fail here. Check the length before reading `nums[0]`."},
  'binary-search-single': {"title":"Search range with only one element","why":"Checks whether the `while (low <= high)` exit condition and the `mid` update work correctly with a single element.","expected":"Finds that single element and terminates (no infinite loop).","learn":"If you update with `low = mid`, it will never stop. Always narrow the range with `mid + 1` / `mid - 1`."},
  'jump-game-unreachable': {"title":"Jumps that cannot reach the end","why":"There is a 0 in the middle, so you cannot move past it. Checks whether the reachability test becomes optimistically true.","expected":"false (the last index is unreachable).","learn":"Track the farthest reachable index at each step. If the farthest reach falls below the current position, return false immediately."},
  'three-sum-duplicates': {"title":"3Sum with repeated values","why":"The same triple is easy to count multiple times. If the duplicate-skipping condition is missing in even one place, the answer grows.","expected":"Only one triple: [[0,0,0]].","learn":"Skip when advancing both `i` and `j` if the value is the same as the previous one. Skipping on only one side is not enough."},
  'word-ladder-maximum': {"title":"Upper limit of 5000 words","why":"Checking one-letter differences against every other word costs 5000^2 = 25,000,000 comparisons. The constraint limit makes the complexity matter.","expected":"Returns the shortest transformation length in a reasonable time (a brute-force scan would be TLE-level).","learn":"Group words by patterns (such as `h*t`) before running BFS. Compress the graph before searching."},
  'dijkstra-negative-edge': {"title":"Passing a negative edge weight to Dijkstra","why":"Dijkstra assumes that once a node is finalized, it will never be improved again. A negative edge breaks that assumption.","expected":"A->C->B with cost -0 is the shortest path, but Dijkstra finalizes A->B with cost 1.","learn":"Use Bellman-Ford or SPFA when negative edges exist. Do not mix algorithms with different assumptions."},
  'lru-cache-zero-capacity': {"title":"LRU cache with capacity 0","why":"It tries to evict the oldest entry even though there is nowhere to store anything. The lower bound on capacity is sometimes not stated in the problem.","expected":"Stores nothing and `get` returns -1. No crash.","learn":"Decide in the constructor whether capacity 0 is allowed; if it is, make `put` return immediately."},
}
