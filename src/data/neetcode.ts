/**
 * NeetCode 150 の並び。問題名・難易度は https://neetcode.io/roadmap の
 * カード表示（2026-12 時点）に合わせている。
 *
 * `lessonId` は、この問題の考え方を実際に動かして確かめられる図鑑の教材。
 * まだ対応する教材が無い問題は undefined とし、ロードマップ上で「準備中」と表示する。
 * 1 つの教材が複数の問題を説明できる場合は、同じ lessonId を共有してよい
 * （例: トポロジカルソートが Course Schedule と II の両方を扱う）。
 */

import { NC_LESSON_IDS } from './neetcode-lesson-map';

export type NCDifficulty = 'Easy' | 'Medium' | 'Hard';
export type NCCategoryId =
  | 'arrays-hashing'
  | 'two-pointers'
  | 'sliding-window'
  | 'stack'
  | 'binary-search'
  | 'linked-list'
  | 'trees'
  | 'tries'
  | 'heap'
  | 'backtracking'
  | 'graphs'
  | 'dp-1d'
  | 'intervals'
  | 'greedy'
  | 'advanced-graphs'
  | 'math'
  | 'dp-2d'
  | 'bit';

export interface NCCategory {
  id: NCCategoryId;
  label: string;
  ja: string;
}

export interface NCProblem {
  /** URL と進捗保存に使う安定した slug */
  id: string;
  /** NeetCode の英語タイトル */
  title: string;
  /** 日本語の短い題名 */
  ja: string;
  difficulty: NCDifficulty;
  category: NCCategoryId;
  /** 図鑑の教材 slug。無ければ未収録。 */
  lessonId?: string;
}

export const NC_CATEGORIES: NCCategory[] = [
  { id: 'arrays-hashing', label: 'Arrays & Hashing', ja: '配列とハッシュ' },
  { id: 'two-pointers', label: 'Two Pointers', ja: '2つのポインタ' },
  { id: 'stack', label: 'Stack', ja: 'スタック' },
  { id: 'linked-list', label: 'Linked List', ja: '連結リスト' },
  { id: 'binary-search', label: 'Binary Search', ja: '二分探索' },
  { id: 'sliding-window', label: 'Sliding Window', ja: 'スライディングウィンドウ' },
  { id: 'trees', label: 'Trees', ja: '木' },
  { id: 'tries', label: 'Tries', ja: 'トライ木' },
  { id: 'heap', label: 'Heap / Priority Queue', ja: 'ヒープ' },
  { id: 'backtracking', label: 'Backtracking', ja: 'バックトラッキング' },
  { id: 'graphs', label: 'Graphs', ja: 'グラフ' },
  { id: 'advanced-graphs', label: 'Advanced Graphs', ja: '発展グラフ' },
  { id: 'dp-1d', label: '1-D Dynamic Programming', ja: '1次元 DP' },
  { id: 'dp-2d', label: '2-D Dynamic Programming', ja: '2次元 DP' },
  { id: 'greedy', label: 'Greedy', ja: '貪欲法' },
  { id: 'intervals', label: 'Intervals', ja: '区間' },
  { id: 'math', label: 'Math & Geometry', ja: '数学と幾何' },
  { id: 'bit', label: 'Bit Manipulation', ja: 'ビット演算' },
];

const p = (
  id: string,
  title: string,
  ja: string,
  difficulty: NCDifficulty,
  category: NCCategoryId,
  lessonId?: string,
): NCProblem => ({ id, title, ja, difficulty, category, lessonId });

const NC_PROBLEMS_RAW: NCProblem[] = [
  // Arrays & Hashing
  p('contains-duplicate', 'Contains Duplicate', '重複の検出', 'Easy', 'arrays-hashing'),
  p('valid-anagram', 'Valid Anagram', 'アナグラム判定', 'Easy', 'arrays-hashing'),
  p('two-sum', 'Two Sum', '2数の和', 'Easy', 'arrays-hashing', 'two-sum'),
  p('group-anagrams', 'Group Anagrams', 'アナグラムのグループ化', 'Medium', 'arrays-hashing', 'group-anagrams'),
  p('top-k-frequent-elements', 'Top K Frequent Elements', '頻度上位K件', 'Medium', 'arrays-hashing', 'top-k-frequent'),
  p('encode-and-decode-strings', 'Encode and Decode Strings', '文字列のエンコードと復元', 'Medium', 'arrays-hashing'),
  p('product-of-array-except-self', 'Product of Array Except Self', '自分以外の積', 'Medium', 'arrays-hashing', 'product-except-self'),
  p('valid-sudoku', 'Valid Sudoku', '数独の検証', 'Medium', 'arrays-hashing'),
  p('longest-consecutive-sequence', 'Longest Consecutive Sequence', '最長連続列', 'Medium', 'arrays-hashing'),

  // Two Pointers
  p('valid-palindrome', 'Valid Palindrome', '回文判定', 'Easy', 'two-pointers', 'palindrome-check'),
  p('two-sum-ii', 'Two Sum II Input Array Is Sorted', '整列配列の2数の和', 'Medium', 'two-pointers', 'two-sum-sorted'),
  p('3sum', '3Sum', '3数の和', 'Medium', 'two-pointers'),
  p('container-with-most-water', 'Container With Most Water', '最も水を多く含む容器', 'Medium', 'two-pointers'),
  p('trapping-rain-water', 'Trapping Rain Water', '雨水のトラップ', 'Hard', 'two-pointers'),

  // Sliding Window
  p('best-time-to-buy-and-sell-stock', 'Best Time to Buy And Sell Stock', '株の売買', 'Easy', 'sliding-window'),
  p('longest-substring-without-repeating-characters', 'Longest Substring Without Repeating Characters', '重複なし最長部分文字列', 'Medium', 'sliding-window', 'longest-unique-substring'),
  p('longest-repeating-character-replacement', 'Longest Repeating Character Replacement', '文字置換後の最長反復', 'Medium', 'sliding-window'),
  p('permutation-in-string', 'Permutation In String', '文字列中の順列', 'Medium', 'sliding-window', 'anagram-window'),
  p('minimum-window-substring', 'Minimum Window Substring', '最小ウィンドウ部分文字列', 'Hard', 'sliding-window'),
  p('sliding-window-maximum', 'Sliding Window Maximum', 'スライディングウィンドウ最大値', 'Hard', 'sliding-window', 'sliding-window-max'),

  // Stack
  p('valid-parentheses', 'Valid Parentheses', '括弧の対応', 'Easy', 'stack', 'valid-parentheses'),
  p('min-stack', 'Min Stack', '最小値付きスタック', 'Medium', 'stack'),
  p('evaluate-reverse-polish-notation', 'Evaluate Reverse Polish Notation', '逆ポーランド記法の評価', 'Medium', 'stack'),
  p('daily-temperatures', 'Daily Temperatures', '毎日の気温', 'Medium', 'stack', 'next-greater'),
  p('car-fleet', 'Car Fleet', '車の隊列', 'Medium', 'stack'),
  p('largest-rectangle-in-histogram', 'Largest Rectangle In Histogram', 'ヒストグラム最大長方形', 'Hard', 'stack', 'largest-rectangle'),

  // Binary Search
  p('binary-search', 'Binary Search', '二分探索', 'Easy', 'binary-search', 'binary-search-bound'),
  p('search-a-2d-matrix', 'Search a 2D Matrix', '2次元行列の探索', 'Medium', 'binary-search'),
  p('koko-eating-bananas', 'Koko Eating Bananas', 'ココのバナナ', 'Medium', 'binary-search', 'binary-search-answer'),
  p('find-minimum-in-rotated-sorted-array', 'Find Minimum In Rotated Sorted Array', '回転整列配列の最小値', 'Medium', 'binary-search'),
  p('search-in-rotated-sorted-array', 'Search In Rotated Sorted Array', '回転整列配列の探索', 'Medium', 'binary-search', 'search-rotated'),
  p('time-based-key-value-store', 'Time Based Key Value Store', '時刻付きキー・バリュー', 'Medium', 'binary-search'),
  p('median-of-two-sorted-arrays', 'Median of Two Sorted Arrays', '2つの整列配列の中央値', 'Hard', 'binary-search'),

  // Linked List
  p('reverse-linked-list', 'Reverse Linked List', '連結リストの反転', 'Easy', 'linked-list'),
  p('merge-two-sorted-lists', 'Merge Two Sorted Lists', '2つの整列リストの併合', 'Easy', 'linked-list'),
  p('linked-list-cycle', 'Linked List Cycle', '循環リストの検出', 'Easy', 'linked-list'),
  p('reorder-list', 'Reorder List', 'リストの並べ替え', 'Medium', 'linked-list'),
  p('remove-nth-node-from-end-of-list', 'Remove Nth Node From End of List', '末尾からN番目の削除', 'Medium', 'linked-list'),
  p('copy-list-with-random-pointer', 'Copy List With Random Pointer', 'ランダムポインタ付きリストの複製', 'Medium', 'linked-list'),
  p('add-two-numbers', 'Add Two Numbers', '2数の加算', 'Medium', 'linked-list'),
  p('find-the-duplicate-number', 'Find The Duplicate Number', '重複数の発見', 'Medium', 'linked-list'),
  p('lru-cache', 'LRU Cache', 'LRUキャッシュ', 'Medium', 'linked-list'),
  p('merge-k-sorted-lists', 'Merge K Sorted Lists', 'K個の整列リストの併合', 'Hard', 'linked-list'),
  p('reverse-nodes-in-k-group', 'Reverse Nodes In K Group', 'K個ずつの反転', 'Hard', 'linked-list'),

  // Trees
  p('invert-binary-tree', 'Invert Binary Tree', '二分木の反転', 'Easy', 'trees'),
  p('maximum-depth-of-binary-tree', 'Maximum Depth of Binary Tree', '二分木の最大深さ', 'Easy', 'trees'),
  p('diameter-of-binary-tree', 'Diameter of Binary Tree', '二分木の直径', 'Easy', 'trees', 'tree-diameter'),
  p('balanced-binary-tree', 'Balanced Binary Tree', '平衡二分木の判定', 'Easy', 'trees'),
  p('same-tree', 'Same Tree', '同じ木の判定', 'Easy', 'trees'),
  p('subtree-of-another-tree', 'Subtree of Another Tree', '部分木の判定', 'Easy', 'trees'),
  p('lowest-common-ancestor-of-a-binary-search-tree', 'Lowest Common Ancestor of a Binary Search Tree', '二分探索木の共通祖先', 'Medium', 'trees', 'lca'),
  p('binary-tree-level-order-traversal', 'Binary Tree Level Order Traversal', 'レベル順走査', 'Medium', 'trees', 'tree-level-order'),
  p('binary-tree-right-side-view', 'Binary Tree Right Side View', '木の右側面', 'Medium', 'trees'),
  p('count-good-nodes-in-binary-tree', 'Count Good Nodes In Binary Tree', '良いノードの数', 'Medium', 'trees'),
  p('validate-binary-search-tree', 'Validate Binary Search Tree', '二分探索木の検証', 'Medium', 'trees'),
  p('kth-smallest-element-in-a-bst', 'Kth Smallest Element In a Bst', '二分探索木のK番目', 'Medium', 'trees'),
  p('construct-binary-tree-from-preorder-and-inorder-traversal', 'Construct Binary Tree From Preorder And Inorder Traversal', '前順・中順からの構築', 'Medium', 'trees'),
  p('binary-tree-maximum-path-sum', 'Binary Tree Maximum Path Sum', '木の最大パス和', 'Hard', 'trees'),
  p('serialize-and-deserialize-binary-tree', 'Serialize And Deserialize Binary Tree', '木の直列化と復元', 'Hard', 'trees'),

  // Tries
  p('implement-trie-prefix-tree', 'Implement Trie Prefix Tree', 'トライ木の実装', 'Medium', 'tries', 'trie-prefix'),
  p('design-add-and-search-words-data-structure', 'Design Add And Search Words Data Structure', 'ワイルドカード辞書', 'Medium', 'tries'),
  p('word-search-ii', 'Word Search II', '単語探索 II', 'Hard', 'tries'),

  // Heap
  p('kth-largest-element-in-a-stream', 'Kth Largest Element In a Stream', 'ストリームのK番目', 'Easy', 'heap'),
  p('last-stone-weight', 'Last Stone Weight', '最後の石の重さ', 'Easy', 'heap'),
  p('k-closest-points-to-origin', 'K Closest Points to Origin', '原点に近いK点', 'Medium', 'heap'),
  p('kth-largest-element-in-an-array', 'Kth Largest Element In An Array', '配列のK番目', 'Medium', 'heap', 'quickselect-kth'),
  p('task-scheduler', 'Task Scheduler', 'タスクスケジューラ', 'Medium', 'heap'),
  p('design-twitter', 'Design Twitter', 'Twitter の設計', 'Medium', 'heap'),
  p('find-median-from-data-stream', 'Find Median From Data Stream', 'ストリームの中央値', 'Hard', 'heap', 'median-stream'),

  // Backtracking
  p('subsets', 'Subsets', '部分集合', 'Medium', 'backtracking', 'subsets'),
  p('combination-sum', 'Combination Sum', '組み合わせの和', 'Medium', 'backtracking', 'combination-sum'),
  p('combination-sum-ii', 'Combination Sum II', '組み合わせの和 II', 'Medium', 'backtracking'),
  p('permutations', 'Permutations', '順列', 'Medium', 'backtracking', 'permutations'),
  p('subsets-ii', 'Subsets II', '部分集合 II', 'Medium', 'backtracking'),
  p('generate-parentheses', 'Generate Parentheses', '括弧の生成', 'Medium', 'backtracking'),
  p('word-search', 'Word Search', '単語探索', 'Medium', 'backtracking'),
  p('palindrome-partitioning', 'Palindrome Partitioning', '回文分割', 'Medium', 'backtracking'),
  p('letter-combinations-of-a-phone-number', 'Letter Combinations of a Phone Number', '電話番号の文字列', 'Medium', 'backtracking'),
  p('n-queens', 'N Queens', 'Nクイーン', 'Hard', 'backtracking', 'n-queens'),

  // Graphs
  p('number-of-islands', 'Number of Islands', '島の数', 'Medium', 'graphs', 'grid-islands'),
  p('max-area-of-island', 'Max Area of Island', '島の最大面積', 'Medium', 'graphs'),
  p('clone-graph', 'Clone Graph', 'グラフの複製', 'Medium', 'graphs'),
  p('walls-and-gates', 'Walls And Gates', '壁と門', 'Medium', 'graphs', 'multi-source-bfs'),
  p('rotting-oranges', 'Rotting Oranges', '腐るオレンジ', 'Medium', 'graphs', 'multi-source-bfs'),
  p('pacific-atlantic-water-flow', 'Pacific Atlantic Water Flow', '太平洋大西洋の水流', 'Medium', 'graphs'),
  p('surrounded-regions', 'Surrounded Regions', '囲まれた領域', 'Medium', 'graphs'),
  p('course-schedule', 'Course Schedule', '履修計画', 'Medium', 'graphs', 'topological-sort'),
  p('course-schedule-ii', 'Course Schedule II', '履修計画 II', 'Medium', 'graphs', 'topological-sort'),
  p('graph-valid-tree', 'Graph Valid Tree', 'グラフが木か', 'Medium', 'graphs', 'union-find'),
  p('number-of-connected-components-in-an-undirected-graph', 'Number of Connected Components In An Undirected Graph', '連結成分の数', 'Medium', 'graphs', 'connected-components'),
  p('redundant-connection', 'Redundant Connection', '冗長な辺', 'Medium', 'graphs', 'union-find'),
  p('word-ladder', 'Word Ladder', '単語ラダー', 'Hard', 'graphs', 'word-ladder'),

  // 1-D Dynamic Programming
  p('climbing-stairs', 'Climbing Stairs', '階段の上り方', 'Easy', 'dp-1d', 'climb-stairs'),
  p('min-cost-climbing-stairs', 'Min Cost Climbing Stairs', '最小コストの階段', 'Easy', 'dp-1d'),
  p('house-robber', 'House Robber', '空き巣', 'Medium', 'dp-1d', 'house-robber'),
  p('house-robber-ii', 'House Robber II', '空き巣 II', 'Medium', 'dp-1d'),
  p('longest-palindromic-substring', 'Longest Palindromic Substring', '最長回文部分文字列', 'Medium', 'dp-1d'),
  p('palindromic-substrings', 'Palindromic Substrings', '回文部分文字列の数', 'Medium', 'dp-1d'),
  p('decode-ways', 'Decode Ways', 'デコード方法', 'Medium', 'dp-1d'),
  p('coin-change', 'Coin Change', '硬貨の両替', 'Medium', 'dp-1d', 'coin-change'),
  p('maximum-product-subarray', 'Maximum Product Subarray', '最大積部分配列', 'Medium', 'dp-1d'),
  p('word-break', 'Word Break', '単語分割', 'Medium', 'dp-1d', 'word-break'),
  p('longest-increasing-subsequence', 'Longest Increasing Subsequence', '最長増加部分列', 'Medium', 'dp-1d', 'lis'),
  p('partition-equal-subset-sum', 'Partition Equal Subset Sum', '等分部分集合', 'Medium', 'dp-1d', 'partition-equal-subset'),

  // Intervals
  p('insert-interval', 'Insert Interval', '区間の挿入', 'Medium', 'intervals'),
  p('merge-intervals', 'Merge Intervals', '区間の併合', 'Medium', 'intervals', 'merge-intervals'),
  p('non-overlapping-intervals', 'Non Overlapping Intervals', '重ならない区間', 'Medium', 'intervals', 'interval-scheduling'),
  p('meeting-rooms', 'Meeting Rooms', '会議室', 'Easy', 'intervals'),
  p('meeting-rooms-ii', 'Meeting Rooms II', '会議室 II', 'Medium', 'intervals', 'sweep-line'),
  p('minimum-interval-to-include-each-query', 'Minimum Interval to Include Each Query', 'クエリを含む最小区間', 'Hard', 'intervals'),

  // Greedy
  p('maximum-subarray', 'Maximum Subarray', '最大部分配列', 'Medium', 'greedy', 'kadane'),
  p('jump-game', 'Jump Game', 'ジャンプゲーム', 'Medium', 'greedy', 'jump-game'),
  p('jump-game-ii', 'Jump Game II', 'ジャンプゲーム II', 'Medium', 'greedy'),
  p('gas-station', 'Gas Station', 'ガソリンスタンド', 'Medium', 'greedy'),
  p('hand-of-straights', 'Hand of Straights', '連続する手札', 'Medium', 'greedy'),
  p('merge-triplets-to-form-target-triplet', 'Merge Triplets to Form Target Triplet', '目標の三つ組', 'Medium', 'greedy'),
  p('partition-labels', 'Partition Labels', '分割ラベル', 'Medium', 'greedy'),
  p('valid-parenthesis-string', 'Valid Parenthesis String', '有効な括弧文字列', 'Medium', 'greedy'),

  // Advanced Graphs
  p('network-delay-time', 'Network Delay Time', 'ネットワーク遅延', 'Medium', 'advanced-graphs', 'dijkstra'),
  p('reconstruct-itinerary', 'Reconstruct Itinerary', '旅程の再構築', 'Hard', 'advanced-graphs'),
  p('min-cost-to-connect-all-points', 'Min Cost to Connect All Points', '全点の最小接続', 'Medium', 'advanced-graphs', 'prim'),
  p('swim-in-rising-water', 'Swim In Rising Water', '水位上昇', 'Hard', 'advanced-graphs'),
  p('alien-dictionary', 'Alien Dictionary', '宇宙人の辞書', 'Hard', 'advanced-graphs'),
  p('cheapest-flights-within-k-stops', 'Cheapest Flights Within K Stops', 'K回乗継以内の最安便', 'Medium', 'advanced-graphs', 'bellman-ford'),

  // Math & Geometry
  p('rotate-image', 'Rotate Image', '画像の回転', 'Medium', 'math'),
  p('spiral-matrix', 'Spiral Matrix', '螺旋行列', 'Medium', 'math'),
  p('set-matrix-zeroes', 'Set Matrix Zeroes', '行列のゼロ化', 'Medium', 'math'),
  p('happy-number', 'Happy Number', 'ハッピー数', 'Easy', 'math'),
  p('plus-one', 'Plus One', '1を足す', 'Easy', 'math'),
  p('powx-n', 'Pow(x, n)', 'べき乗', 'Medium', 'math', 'fast-power'),
  p('multiply-strings', 'Multiply Strings', '文字列の掛け算', 'Medium', 'math'),
  p('detect-squares', 'Detect Squares', '正方形の検出', 'Medium', 'math'),

  // 2-D Dynamic Programming
  p('unique-paths', 'Unique Paths', '一意な経路', 'Medium', 'dp-2d', 'unique-paths'),
  p('longest-common-subsequence', 'Longest Common Subsequence', '最長共通部分列', 'Medium', 'dp-2d', 'lcs'),
  p('best-time-to-buy-and-sell-stock-with-cooldown', 'Best Time to Buy And Sell Stock With Cooldown', '冷却付き株売買', 'Medium', 'dp-2d'),
  p('coin-change-ii', 'Coin Change II', '硬貨の両替 II', 'Medium', 'dp-2d'),
  p('target-sum', 'Target Sum', '目標和', 'Medium', 'dp-2d', 'partition-equal-subset'),
  p('interleaving-string', 'Interleaving String', '交互文字列', 'Medium', 'dp-2d'),
  p('longest-increasing-path-in-a-matrix', 'Longest Increasing Path In a Matrix', '行列の最長増加経路', 'Hard', 'dp-2d'),
  p('distinct-subsequences', 'Distinct Subsequences', '異なる部分列', 'Hard', 'dp-2d'),
  p('edit-distance', 'Edit Distance', '編集距離', 'Medium', 'dp-2d', 'edit-distance'),
  p('burst-balloons', 'Burst Balloons', '風船割り', 'Hard', 'dp-2d', 'interval-dp'),
  p('regular-expression-matching', 'Regular Expression Matching', '正規表現マッチ', 'Hard', 'dp-2d'),

  // Bit Manipulation
  p('single-number', 'Single Number', '1つの数', 'Easy', 'bit', 'single-number'),
  p('number-of-1-bits', 'Number of 1 Bits', '1ビットの数', 'Easy', 'bit'),
  p('counting-bits', 'Counting Bits', 'ビットの数え上げ', 'Easy', 'bit', 'counting-bits'),
  p('reverse-bits', 'Reverse Bits', 'ビットの反転', 'Easy', 'bit'),
  p('missing-number', 'Missing Number', '欠けている数', 'Easy', 'bit'),
  p('sum-of-two-integers', 'Sum of Two Integers', '2整数の和', 'Medium', 'bit'),
  p('reverse-integer', 'Reverse Integer', '整数の反転', 'Medium', 'bit'),
];

export const NC_CATEGORY_MAP = new Map(NC_CATEGORIES.map((category) => [category.id, category]));

/**
 * ロードマップのカテゴリ順（学習順）に並べ替えた 150 問。
 * カテゴリ内は元の並びを保つ。
 */
const CATEGORY_RANK = new Map(NC_CATEGORIES.map((category, index) => [category.id, index]));
export const NC_PROBLEMS: NCProblem[] = NC_PROBLEMS_RAW.map((problem) =>
  problem.lessonId ? problem : { ...problem, lessonId: NC_LESSON_IDS[problem.id] },
).sort((a, b) => (CATEGORY_RANK.get(a.category) ?? 0) - (CATEGORY_RANK.get(b.category) ?? 0));

/** 問題の通し番号（1 始まり）。 */
export function ncOrder(problemId: string): number {
  return NC_PROBLEMS.findIndex((problem) => problem.id === problemId) + 1;
}

/** 教材 slug から、その教材で説明できる NeetCode 問題を引く。 */
export const NC_BY_LESSON = (() => {
  const map = new Map<string, NCProblem[]>();
  NC_PROBLEMS.forEach((problem) => {
    if (!problem.lessonId) return;
    const list = map.get(problem.lessonId) ?? [];
    list.push(problem);
    map.set(problem.lessonId, list);
  });
  return map;
})();

export const NC_COUNT = NC_PROBLEMS.length;
export const NC_DIFFICULTY_LABEL: Record<NCDifficulty, string> = {
  Easy: '初級',
  Medium: '中級',
  Hard: '応用',
};
