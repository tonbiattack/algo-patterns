/**
 * batch-b2: graph-tree lessons 071-080 (担当: tree-diameter 〜 iterative-dfs)
 *
 * Notes:
 * - euler-tour: CODE_TS takes (root: TreeNode | null) — TreeNode arg; skipped (same reason as tree-dfs/tree-level-order in skipped.mjs). skipped.mjs is not edited per instructions.
 * - dag-longest-path: CODE_TS takes edges as {from,to,w} objects while Python/Go take tuple-like args; cross-language arg shape is not uniform, so omitted here. Manual trace/case verification covers it.
 * - multi-source-bfs: uses sentinel grid (-1 empty, 0 source, -2 wall) and returns grid; included.
 */
export default {
  'tree-diameter': {
    fn: 'treeDiameter',
    cases: [
      { args: [5, [[0,1],[1,2],[2,3],[2,4]]], expect: 3 },
      { args: [5, [[0,1],[1,2],[2,3],[3,4]]], expect: 4 },
      { args: [5, [[0,1],[0,2],[0,3],[0,4]]], expect: 2 },
      { args: [1, []], expect: 0 },
    ],
  },
  'sweep-line': {
    fn: 'maxOverlap',
    cases: [
      { args: [[[1,4],[2,5],[7,8]]], expect: 2 },
      { args: [[[1,5],[2,6],[3,7]]], expect: 3 },
      { args: [[[1,2],[2,3],[3,4]]], expect: 1 },
      { args: [[[1,2],[3,4],[5,6]]], expect: 1 },
    ],
  },
  'interval-cover': {
    fn: 'minCover',
    cases: [
      { args: [[0,10], [[0,3],[2,7],[6,10],[7,11]]], expect: 3 },
      { args: [[0,10], [[0,3],[4,7],[8,10]]], expect: -1 },
      { args: [[0,5], [[0,5],[1,2]]], expect: 1 },
      { args: [[0,6], [[0,2],[2,4],[4,6]]], expect: 3 },
    ],
  },
  'directed-cycle-detect': {
    fn: 'hasCycleDirected',
    cases: [
      { args: [['A','B','C'], [['A','B'],['B','C'],['C','A']]], expect: true },
      { args: [['A','B','C','D'], [['A','B'],['A','C'],['B','D'],['C','D']]], expect: false },
      { args: [['A','B','C','D'], [['A','B'],['C','D'],['D','C']]], expect: true },
      { args: [['A','B'], [['A','B']]], expect: false },
    ],
  },
  'word-ladder': {
    fn: 'ladderLength',
    cases: [
      { args: ['hit', 'cog', ['hot','dot','dog','lot','log','cog']], expect: 5 },
      { args: ['hit', 'cog', ['hot','dot','dog','lot','log']], expect: 0 },
      { args: ['hot', 'dot', ['dot']], expect: 2 },
      { args: ['same', 'same', ['same']], expect: 1 },
    ],
  },
  'grid-islands': {
    fn: 'numIslands',
    cases: [
      { args: [[['1','1','0','0','0'],['1','1','0','0','0'],['0','0','1','0','0'],['0','0','0','1','1']]], expect: 3 },
      { args: [[['0','0','0'],['0','0','0']]], expect: 0 },
      { args: [[['1','1','1'],['1','0','1'],['1','1','1']]], expect: 1 },
      { args: [[['1']]], expect: 1 },
    ],
  },
  'multi-source-bfs': {
    fn: 'nearestSource',
    cases: [
      { args: [[[-1,-1,0],[-1,-2,-1],[0,-1,-1]]], expect: [[2,1,0],[1,-2,1],[0,1,2]] },
      { args: [[[0,-2,-1],[-2,-2,-1],[-1,-1,-1]]], expect: [[0,-2,3],[-2,-2,2],[2,1,2]] },
      { args: [[[-1,-1],[-1,-1]]], expect: [[-1,-1],[-1,-1]] },
      { args: [[[0,0],[0,0]]], expect: [[0,0],[0,0]] },
    ],
  },
  'iterative-dfs': {
    fn: 'iterativeDFS',
    cases: [
      { args: [['A','B','C','D','E','F'], [['A','B'],['A','C'],['B','D'],['B','E'],['C','F']], 'A'], expect: ['A','B','D','E','C','F'] },
      { args: [['A','B','C','D'], [['A','B'],['B','C'],['C','D']], 'A'], expect: ['A','B','C','D'] },
      { args: [['A','B','C'], [['A','C'],['A','B']], 'A'], expect: ['A','B','C'] },
      { args: [['A','B','C','D'], [['A','B'],['C','D']], 'A'], expect: ['A','B'] },
    ],
  },
};
