# プロパティ検証の棚卸し

このファイルは `npm run property:inventory` で生成します。手で編集しないでください。

- 教材: 198
- プロパティ定義: 198
- 免除: 0

## プロパティ定義

| カテゴリ | 教材 | 確かめていること |
| --- | --- | --- |
| 配列・文字列 | `two-sum` 2 数の和を 1 回の走査で見つける | 返した 2 添字は異なり、値の和が目標に一致するか、解が存在しない |
| 配列・文字列 | `most-frequent-number` 最頻値を Map で数える | 返した値は nums に含まれ、出現回数が最大で、同数なら最初に現れた値である |
| 配列・文字列 | `two-sum-sorted` ソート済み配列の 2 数の和 | 返した 2 添字は相異なり和が target に一致するか、解が無ければ [-1] を返す |
| 配列・文字列 | `palindrome-check` 回文かどうかを両端から確かめる | 返した真偽は「文字列が自身の反転と一致するか」と一致する |
| 配列・文字列 | `max-sum-fixed-window` 固定長ウィンドウの最大和 | 返した値は長さ k の全連続区間の和の最大値と一致する |
| 配列・文字列 | `longest-unique-substring` 重複のない最長部分文字列 | 返した長さは重複文字を含まない最長連続部分文字列の長さと一致する |
| 配列・文字列 | `range-sum-query` 累積和で区間の和を求める | 返した値は区間 [left, right]（両端含む）の要素の和と一致する |
| 配列・文字列 | `subarray-sum-k` 和が k になる連続部分配列の個数 | 返した個数は和が k になる連続部分配列の個数と一致する（負数を含む） |
| 配列・文字列 | `product-except-self` 自分以外の積を配列で返す | 各位置の値は、自分以外の全要素の積と一致する（0 や負数を含んでも） |
| 配列・文字列 | `difference-array` 差分配列で区間加算 | 差分の累積は、各区間加算を愚直に適用した結果と一致する |
| 配列・文字列 | `coordinate-compression` 座標圧縮 | 同じ値は同じ順位、異なる値は大小どおりの順位（0 始まりの連番）になる |
| 配列・文字列 | `kadane` Kadane 法（最大部分配列和） | 返す最大部分配列和は、全連続区間の和の最大値と一致する |
| 配列・文字列 | `kmp-search` KMP 法 | LPS を使った探索位置は、素朴な indexOf の最初の一致位置と一致する |
| 配列・文字列 | `z-algorithm` Z algorithm | z[i] は s と s[i..] の先頭一致長、z[0] は 0 になる |
| 配列・文字列 | `rolling-hash` ローリングハッシュ | 窓ハッシュで絞った探索位置は、文字列比較で確かめた最初の一致位置と一致する |
| 配列・文字列 | `fenwick-tree` Fenwick Tree（BIT） | sum の答えは、add を順に反映した配列の区間和と一致する |
| 配列・文字列 | `prefix-sum-2d` 2 次元累積和で長方形の和 | 返す和は、長方形 (r1,c1)-(r2,c2) を素朴に足し直した値と一致する |
| 配列・文字列 | `anagram-window` アナグラムの窓 | 返す開始位置は、そこから \|p\| 文字が p のアナグラムになる最小の添字（無ければ -1） |
| 配列・文字列 | `group-anagrams` アナグラムのグループ化 | 全単語がちょうど 1 グループに入り、各グループは同じ署名（ソート済み文字列）を共有する |
| 配列・文字列 | `merge-sorted-arrays` 2 つの整列配列の併合 | 両配列の全要素を昇順に並べた結果と一致し、要素数が \|A\|+\|B\| になる |
| 配列・文字列 | `remove-duplicates` 整列配列の重複除去 | 昇順入力を重複除去した配列と一致し、元の配列を先頭から部分列として含む |
| 配列・文字列 | `rotate-array` 配列の右回転 | 要素の多重集合を保ち、右へ k mod n 回転した並びと一致する |
| 配列・文字列 | `next-permutation` 次の順列 | 辞書順で次の順列になり、最後の順列なら昇順に戻る（要素の多重集合は不変） |
| 配列・文字列 | `majority-element` 過半数要素（Boyer-Moore） | 過半数要素（一意）を返す |
| 配列・文字列 | `contains-duplicate` Contains Duplicate | 重複の有無は Set による一意数の比較と一致 |
| 配列・文字列 | `valid-anagram` Valid Anagram | 文字の出現回数が一致するかは文字列のソート結果と一致 |
| 配列・文字列 | `encode-and-decode-strings` Encode and Decode Strings | 任意の文字列配列をエンコードしてデコードすると元に戻り、境界文字 # を含んでも壊れない |
| 配列・文字列 | `valid-sudoku` Valid Sudoku | 数独の妥当性は行・列・3x3 ブロックの重複検査と一致 |
| 配列・文字列 | `longest-consecutive-sequence` Longest Consecutive Sequence | 連続する整数列の最長の長さはソート後の走査と一致 |
| 配列・文字列 | `3sum` 3Sum | 返した三つ組は重複がなく、和が 0 になる全三つ組の集合と一致する |
| 配列・文字列 | `container-with-most-water` Container With Most Water | 返した面積は 2 本の組で作れる面積の最大値と一致する |
| 配列・文字列 | `trapping-rain-water` Trapping Rain Water | 返した水量は各位置の左右最大高から求めた総水量と一致する |
| 配列・文字列 | `best-time-to-buy-and-sell-stock` Best Time to Buy and Sell Stock | 返した利益は前で買って後で売る全組の差益の最大値と一致する |
| 配列・文字列 | `longest-repeating-character-replacement` Longest Repeating Character Replacement | 返した長さは置換 k 回で同一文字にできる最長連続区間の長さと一致する |
| 配列・文字列 | `minimum-window-substring` Minimum Window Substring | 返した文字列は t を必要回数含む s の部分文字列で、その長さが最短である |
| 探索・区間・ヒープ | `binary-search-bound` ソート済み配列から目標値を探す | target が見つかればその値を持つ添字、無ければ -1 を返す |
| 探索・区間・ヒープ | `search-rotated` 回転した配列の探索 | 回転した配列でも target の添字、無ければ -1 を返す |
| 探索・区間・ヒープ | `binary-search-answer` 答えを二分探索する | k 分割した部分和の最大値として達成できる最小値を返す |
| 探索・区間・ヒープ | `next-greater` 次に大きい要素 | 各要素について右で最初に現れるより大きい値、無ければ -1 を返す |
| 探索・区間・ヒープ | `largest-rectangle` ヒストグラムの最大長方形 | ヒストグラムで作れる長方形の最大面積を返す |
| 探索・区間・ヒープ | `top-k-frequent` 頻度上位 k 件 | 出力は重複なしの k 件で、その頻度が上位 k 件と一致する |
| 探索・区間・ヒープ | `median-stream` ストリームの中央値 | 各時点の中央値（奇数は中央、偶数は中央2つの平均）を順に返す |
| 探索・区間・ヒープ | `merge-intervals` 区間の併合 | 併合結果は入力区間の和集合と一致し、互いに重ならない昇順の区間になる |
| 探索・区間・ヒープ | `interval-scheduling` 重ならない区間の最大選択 | 選べる区間の最大数は非重複な部分集合の最大基数に一致する |
| 探索・区間・ヒープ | `valid-parentheses` 括弧の対応をスタックで確かめる | 有効判定は独立実装の括弧対応検査と一致する |
| 探索・区間・ヒープ | `sliding-window-max` スライディングウィンドウ最大 | 各窓の最大値が全窓の素朴な最大値列と一致する |
| 探索・区間・ヒープ | `quickselect-kth` クイックセレクトで k 番目 | 返る値は 1 始まり k 番目の小さい値（ソート後の nums[k-1]）と一致する |
| 探索・区間・ヒープ | `segment-tree` セグメント木（区間最大） | 区間最大クエリの結果が配列の該当範囲の最大値と一致する |
| 探索・区間・ヒープ | `sparse-table` Sparse Table で区間最小 | 区間最小クエリの結果が配列の該当範囲の最小値と一致する |
| 探索・区間・ヒープ | `ternary-search` 三分探索で山の頂点を探す | 返す添字は単峰列の最大値の位置と一致する |
| 探索・区間・ヒープ | `min-stack` Min Stack | top と getMin の出力列がスタックの素直な参照実装と一致する |
| 探索・区間・ヒープ | `median-of-two-sorted-arrays` 2つのソート済み配列の中央値 | 2 つの昇順配列をマージした中央値に一致する |
| 探索・区間・ヒープ | `last-stone-weight` Last Stone Weight | 最大 2 個を削って差を戻す操作列の結果に一致する |
| 探索・区間・ヒープ | `task-scheduler` Task Scheduler | 最頻タスク数から求まる最短間隔に一致する |
| 探索・区間・ヒープ | `kth-largest-element-in-a-stream` Kth Largest Element in a Stream | 追加ごとの k 番目に大きい値の並びに一致する |
| 探索・区間・ヒープ | `k-closest-points-to-origin` K Closest Points to Origin | k 個で原点に最も近く、同距離の境界以外は選び方が一意な距離集合に一致する |
| 探索・区間・ヒープ | `design-twitter` Design Twitter | 各ユーザーのフィードが自分とフォロー先のツイートを新しい順に最大 10 件返す |
| 探索・区間・ヒープ | `time-based-key-value-store` Time Based Key Value Store | get が指定時刻以前で最新の set の値を返す（なければ空文字） |
| 探索・区間・ヒープ | `daily-temperatures` Daily Temperatures | 各日について次に高い気温の日までの日数（なければ 0）に一致する |
| 探索・区間・ヒープ | `insert-interval` Insert Interval | 新区間を挿入し、重なり・接触する区間を併合した列に一致する |
| 探索・区間・ヒープ | `evaluate-reverse-polish-notation` Evaluate Reverse Polish Notation | 逆ポーランド記法をスタックで評価した値（除算は 0 方向切り捨て）に一致する |
| 探索・区間・ヒープ | `find-minimum-in-rotated-sorted-array` Find Minimum In Rotated Sorted Array | 回転した昇順配列の最小値に一致する |
| 探索・区間・ヒープ | `minimum-interval-to-include-each-query` Minimum Interval to Include Each Query | 各クエリを含む区間の最小長（なければ -1）の並びに一致する |
| 探索・区間・ヒープ | `search-a-2d-matrix` Search a 2D Matrix | 各行・各列が昇順の行列で target の有無に一致する |
| 探索・区間・ヒープ | `car-fleet` Car Fleet | 目的地に同じ時刻で着く車を 1 つの隊にまとめた隊数に一致する |
| 探索・区間・ヒープ | `meeting-rooms` Meeting Rooms | 区間がすべて重ならないときだけ true に一致する |
| グラフ・木 | `bipartite-check` 二部グラフ判定 | 2 色で塗り分けられるかどうかに一致する |
| グラフ・木 | `lca` 二分累乗法による LCA | 深さを揃えて親をたどる素朴な LCA に一致する |
| グラフ・木 | `tree-diameter` 木の直径を求める | 木の 2 回 BFS（最遠点からの最遠距離）に一致する |
| グラフ・木 | `euler-tour` Euler Tour で部分木を区間にする | 木のプリオーダー訪問順に一致する（null の子は空） |
| グラフ・木 | `sweep-line` スイープラインで重なりの最大数を求める | 区間を [start,end) としたときの最大同時重なり数に一致する |
| グラフ・木 | `interval-cover` 区間被覆（最小本数） | 貪欲法で目標区間を最小本数で覆った本数（覆えなければ -1）に一致する |
| グラフ・木 | `directed-cycle-detect` 有向グラフの閉路検出 | 有向グラフに閉路があるかどうかに一致する（3 色 DFS） |
| グラフ・木 | `word-ladder` 単語のしりとり最短変形 | 1 文字違いの辺を張った最短経路の単語数（到達不能は 0）に一致する |
| グラフ・木 | `reverse-linked-list` 連結リストを反転する | 反転した連結リストの値列は入力の逆順と一致する |
| グラフ・木 | `merge-two-sorted-lists` 2つのソート済みリストを併合する | 2 本の昇順リストをまとめた結果は全体を並べ替えた列と一致する |
| グラフ・木 | `linked-list-cycle` 連結リストの循環を検出する | 循環があることと cyclePos が 0 以上であることが同値 |
| グラフ・木 | `reorder-list` 連結リストを並べ替える | 並べ替えた連結リストは両端から交互に取った列と一致する |
| グラフ・木 | `remove-nth-node-from-end-of-list` Remove Nth Node From End of List | 末尾から n 番目のノードを除いた列は単純な添字の除去と一致する |
| グラフ・木 | `copy-list-with-random-pointer` Copy List With Random Pointer | 複製したリストは値とランダム参照のインデックスを入力どおりに保つ |
| グラフ・木 | `add-two-numbers` Add Two Numbers | 逆順に並んだ 2 数の和の桁列は独立な筆算と一致する |
| グラフ・木 | `find-the-duplicate-number` Find The Duplicate Number | 重複して現れる値は値の出現回数を数えた重複値と一致する |
| グラフ・木 | `lru-cache` LRU Cache | get の結果列は挿入順 Map による独立シミュレーションと一致する |
| グラフ・木 | `merge-k-sorted-lists` K個のソート済みリストを併合する | 複数リストのマージ結果は全要素を平坦化して並べ替えた列と一致する |
| グラフ・木 | `reverse-nodes-in-k-group` K個ずつノードを反転する | k 個ずつの反転結果は k 要素の区間ごとに逆順にした列と一致する |
| グラフ・木 | `invert-binary-tree` 二分木を反転する | 左右を反転した木は参照実装の反転結果と木として一致する |
| グラフ・木 | `maximum-depth-of-binary-tree` 二分木の最大深さを求める | 木の高さは葉までの最長経路のノード数と一致 |
| グラフ・木 | `balanced-binary-tree` 二分木が平衡か判定する | 全ノードで左右の高さの差が 1 以下であることと同値 |
| グラフ・木 | `same-tree` Same Tree | 2 本の木が構造と値の両方で同じであることと同値 |
| グラフ・木 | `subtree-of-another-tree` Subtree of Another Tree | あるノード以下の部分木が sub と一致するかと同値 |
| グラフ・木 | `binary-tree-right-side-view` Binary Tree Right Side View | 各深さの最も右のノードの値を上から順に返す |
| グラフ・木 | `count-good-nodes-in-binary-tree` Count Good Nodes in Binary Tree | 根から自分までの経路で値が最大（以上）のノード数と一致 |
| グラフ・木 | `validate-binary-search-tree` Validate Binary Search Tree | 二分探索木の定義（左部分木 < 根 < 右部分木）と同値 |
| グラフ・木 | `connected-components` 連結成分の数を数える | 連結成分の数は素集合データ構造で数えた成分数と一致 |
| グラフ・木 | `union-find` Union-Find で連結成分を管理する | Union-Find で数えた連結成分の数は素集合で独立に数えた値と一致 |
| グラフ・木 | `shortest-path-bfs` 重み無しグラフの最短距離 | 始点からの最短距離（辺数）は独立な幅優先探索の結果と一致し、未到達は -1 |
| グラフ・木 | `topological-sort` 依存関係を順序に並べる | 閉路があれば「閉路あり」、なければ全頂点を 1 回ずつ含み全ての辺の順序を満たす並び |
| グラフ・木 | `tarjan-scc` 強連結成分（Tarjan） | 強連結成分の集合は相互到達性から求めた分割と一致する |
| グラフ・木 | `bridges` 橋の検出 | 橋の集合は各辺を取り除いたとき連結性が失われる辺の集合と一致する |
| グラフ・木 | `articulation-points` 関節点の検出 | 関節点の集合は頂点を除いたとき連結成分数が増える頂点の集合と一致する |
| グラフ・木 | `prim` Prim 法（最小全域木） | 最小全域木の重みは独立な Prim 法と一致し、非連結なら到達成分の重みを disconnected: で返す |
| グラフ・木 | `kruskal` 最小全域木（Kruskal） | 最小全域木の重みは独立な Kruskal 法と一致し、非連結なら「非連結」を返す |
| グラフ・木 | `zero-one-bfs` 0-1 BFS で最短距離 | 0/1 重みグラフの最短距離は独立なダイクストラ法の結果と一致し、未到達は -1 |
| グラフ・木 | `tree-dfs` 木を深さ優先でたどる | ヒープ添字の木をたどる行きがけ順は null を飛ばす独立 DFS と一致する |
| グラフ・木 | `tree-level-order` 木を階層ごとに走査する | 階層ごとの値の列は独立な幅優先探索の結果と一致する |
| グラフ・木 | `trie-prefix` Trie で接頭辞を数える | 接頭辞で始まる単語の数は単語を全走査した startsWith の数と一致する |
| グラフ・木 | `dijkstra` 重みつき最短経路を確定させる | 各頂点の最短距離は全走査のダイクストラで計算した結果と一致する |
| グラフ・木 | `bellman-ford` Bellman-Ford 法 | 全頂点の最短距離は辺を n-1 回緩和するベルマンフォードと一致し、未到達は ∞ になる |
| グラフ・木 | `floyd-warshall` Floyd-Warshall 法 | 全頂点対の最短距離行列は三重ループのフロイド・ワーシャルと一致し、未到達は ∞ になる |
| グラフ・木 | `grid-islands` グリッドの島の数 | 島の数は 1 のマスを上下左右で塗りつぶして数えた連結成分の数と一致する |
| グラフ・木 | `dag-longest-path` DAG の最長経路 | DAG の最長経路長は全辺を緩和する独立 DP の結果と一致し、到達不能は unreachable になる |
| グラフ・木 | `multi-source-bfs` 多始点 BFS（最も近い水源） | 各マスの水源までの距離は複数始点の幅優先探索の結果と一致し、壁は #、到達不能は -1 になる |
| グラフ・木 | `iterative-dfs` 明示スタックによる DFS | スタックによる訪問順は隣接頂点を降順に積む独立シミュレーションと一致する |
| グラフ・木 | `kth-smallest-element-in-a-bst` Kth Smallest Element in a BST | BST の k 番目に小さい値は木の全値を昇順に並べた k 番目と一致する |
| グラフ・木 | `construct-binary-tree-from-preorder-and-inorder-traversal` Construct Binary Tree from Preorder and Inorder Traversal | 先行順と中間順から一意に決まる木のレベル順表現が再構築と一致する |
| グラフ・木 | `binary-tree-maximum-path-sum` Binary Tree Maximum Path Sum | 任意の頂点を始点終点とする経路の最大和はすべての経路を総当たりした結果と一致する（全負の木も含む） |
| グラフ・木 | `serialize-deserialize-tree` Serialize and Deserialize Binary Tree | 直列化して復元した木のレベル順表現は元の木のレベル順表現と等しい |
| グラフ・木 | `design-add-and-search-words-data-structure` Design Add and Search Words Data Structure | ワイルドカード検索の結果列は登録済み単語を全走査した判定と一致する |
| グラフ・木 | `word-search-ii` Word Search II | 見つかる単語の集合は各単語を独立に全マスから探索した結果と一致する |
| グラフ・木 | `bst-lca` 二分探索木の最小共通祖先 | BST の 2 値の LCA は根から BST の大小関係で下降した到達点と一致する |
| グラフ・木 | `max-area-of-island` Max Area of Island | 最大の島の面積は独立な BFS の最大面積と一致する |
| グラフ・木 | `clone-graph` Clone Graph | 複製した隣接リストは元の窓接リストと同一で、ノード数と各隣接リストが保たれる |
| グラフ・木 | `pacific-atlantic-water-flow` Pacific Atlantic Water Flow | 両方の海へ流れられるセルは、海側から逆に辿る独立な探索の結果と一致する |
| グラフ・木 | `surrounded-regions` 囲まれた領域 | 境界から到達できる O は残り、囲まれた O だけが X に変わる |
| グラフ・木 | `reconstruct-itinerary` Reconstruct Itinerary | 全航空券を 1 回ずつ使い JFK から出発する行程のうち辞書順最小のものと一致する |
| グラフ・木 | `swim-in-rising-water` Swim in Rising Water | ゴール到達の最小時刻はミニマックス経路の独立なダイクストラ計算と一致する |
| グラフ・木 | `alien-dictionary` Alien Dictionary | 文字の順序は単語間の制約を満たす全文字の並び、または矛盾時は空文字 |
| 動的計画法・探索 | `subsets` 部分集合をすべて列挙する（冪集合） | 部分集合の個数は 2^n、重複なし、各要素は入力の部分集合 |
| 動的計画法・探索 | `permutations` 順列をすべて列挙する | 順列の個数は n!、各順列は入力の並べ替え、重複なし |
| 動的計画法・探索 | `combinations` 組み合わせをすべて列挙する | 1..n から k 個を選ぶ組合せを重複なくすべて列挙 |
| 動的計画法・探索 | `combination-sum` 合計が目標になる組み合わせ（重複使用可・枝刈り） | 重複なしの組合せで合計が目標値、重複なくすべて列挙 |
| 動的計画法・探索 | `climb-stairs` 階段の上り方 | 上り方の数はフィボナッチ漸化式と一致 |
| 動的計画法・探索 | `knapsack` 0-1 ナップサック | 全部分集合の総当たりと最大価値が一致 |
| 動的計画法・探索 | `lcs` 最長共通部分列 | LCS の長さは 2 次元 DP と一致、0〜最小長の範囲 |
| 動的計画法・探索 | `coin-change` 少ない枚数で金額を作る | 最小の硬貨枚数は独立な動的計画法と一致し、作れない金額は -1 になる |
| 動的計画法・探索 | `coin-change-ii` Coin Change II | 作れる組み合わせの数は独立な順序を区別しない DP と一致する |
| 動的計画法・探索 | `target-sum` Target Sum | 符号の付け方の数は全探索で数えたときの数と一致する |
| 動的計画法・探索 | `partition-equal-subset` 部分集合の等分割 | 等分割できることは全体の半分に等しい部分集合が存在することと同値 |
| 動的計画法・探索 | `house-robber` 隣り合う家を選ばずに稼ぐ | 隣り合う家を選ばない最大額は独立な直前 2 状態 DP と一致する |
| 動的計画法・探索 | `house-robber-ii` 円環の家で盗む最大額 | 円環の最大額は先頭を除く直線と末尾を除く直線の大きい方と一致する |
| 動的計画法・探索 | `min-cost-climbing-stairs` 階段の最小コスト | 頂上までの最小コストは前の 2 段からの遷移を独立に計算した結果と一致する |
| 動的計画法・探索 | `longest-palindromic-subsequence` 最長回文部分列 | 最長回文部分列の長さは素朴な区間 DP と一致し、0〜\|s\| の範囲 |
| 動的計画法・探索 | `longest-palindromic-substring` 最長回文部分文字列 | 返された文字列は元の連続部分文字列の回文で、その長さが最長 |
| 動的計画法・探索 | `palindromic-substrings` 回文部分文字列の数 | 回文部分文字列の個数は全列挙と一致 |
| 動的計画法・探索 | `palindrome-partitioning` Palindrome Partitioning | すべての回文分割を重複なく列挙し、各分割の連結は元の文字列 |
| 動的計画法・探索 | `decode-ways` Decode Ways | デコード方法数は独立の DP と一致 |
| 動的計画法・探索 | `word-break` 単語分割 | 辞書による分割可否は独立の到達可能性と一致 |
| 動的計画法・探索 | `edit-distance` 編集距離 | 編集距離は独立のレーベンシュタイン DP と一致し、\|a\| と \|b\| の差以下にならない |
| 動的計画法・探索 | `lis` 最長増加部分列 | 最長増加部分列の長さは O(n^2) DP と一致し、1〜n の範囲 |
| 動的計画法・探索 | `longest-increasing-path-in-a-matrix` Longest Increasing Path in a Matrix | 最長増加路の長さはメモ化 DFS と一致し、1〜セル数の範囲 |
| 動的計画法・探索 | `maximum-product-subarray` Maximum Product Subarray | 最大積は全連続部分列の全列挙と一致 |
| 動的計画法・探索 | `jump-game` ジャンプゲーム | 到達可否は最遠点の素朴な更新と一致 |
| 動的計画法・探索 | `jump-game-ii` Jump Game II | 最小ジャンプ回数は素朴 DP と一致（到達可能な入力を生成） |
| 動的計画法・探索 | `best-time-to-buy-and-sell-stock-with-cooldown` Best Time to Buy and Sell Stock with Cooldown | 最大利益は全売買を探索する再帰と一致し、0 以上 |
| 動的計画法・探索 | `gas-station` Gas Station | 出発位置は全始点の素朴な試行と一致し、総量不足なら -1 |
| 動的計画法・探索 | `unique-paths` 格子の経路数 | 右/下のみの経路数は二項係数 C(m+n-2, m-1) および経路全探索と一致する |
| 動的計画法・探索 | `minimum-path-sum` 格子の最小経路和 | 最小経路和は全経路を列挙した最小値と一致し、左上の値以上になる |
| 動的計画法・探索 | `interval-dp` 区間 DP（行列連鎖） | 最小のスカラー乗算回数は括弧付けの全列挙の最小値と一致する |
| 動的計画法・探索 | `distinct-subsequences` Distinct Subsequences | s の部分列として t が現れる通り数は全部分列の総当たりと一致する |
| 動的計画法・探索 | `combination-sum-ii` Combination Sum II | 各要素 1 回で target になる重複なしの組合せ集合は全部分集合の総当たりと一致する |
| 動的計画法・探索 | `subsets-ii` Subsets II | 重複を除いた部分集合の集合は全部分集合の総当たりと一致する |
| 動的計画法・探索 | `valid-parenthesis-string` Valid Parenthesis String | ワイルドカードの全展開に正しい括弧列があるかと同値で、'*' の無い入力は通常の括弧判定と一致 |
| 動的計画法・探索 | `generate-parentheses` Generate Parentheses | 正しい括弧列を重複なくすべて列挙し、個数はカタラン数 |
| 動的計画法・探索 | `letter-combinations-of-a-phone-number` Letter Combinations of a Phone Number | 数字列のすべての文字割り当ての直積を重複なく列挙 |
| 動的計画法・探索 | `n-queens` N クイーン | N クイーンの解を重複なくすべて列挙し、各盤面は縦横斜めに衝突しない |
| 動的計画法・探索 | `word-search` Word Search | 単語検索の可否は DFS 全探索と一致 |
| 動的計画法・探索 | `partition-labels` Partition Labels | ラベル分割のサイズ列は独立実装と一致し、合計は文字列長 |
| 動的計画法・探索 | `merge-triplets-to-form-target-triplet` Merge Triplets to Form Target Triplet | 三つ組の合成可否は部分集合の全列挙と一致 |
| 動的計画法・探索 | `hand-of-straights` Hand of Straights | 連続した組に分けられるかは独立実装と一致 |
| 動的計画法・探索 | `bitmask-dp-tsp` 巡回セールスマン（ビットDP） | 全順列の総当たりによる最短周回距離と一致し、0 以上になる |
| 動的計画法・探索 | `digit-dp` 桁 DP（4 を含まない数） | 1〜n を走査した個数と一致し、0〜n の範囲に収まる |
| 動的計画法・探索 | `meet-in-the-middle` Meet in the Middle | 全部分集合の列挙による個数と一致し、0〜2^n に収まる |
| 動的計画法・探索 | `tree-dp-mis` 木の最大独立集合 | 選ぶ頂点集合の全列挙による最大重みと一致し、重み合計を超えない |
| 動的計画法・探索 | `regular-expression-matching` Regular Expression Matching | 素朴な再帰バックトラックによる全体一致判定と一致する |
| 動的計画法・探索 | `interleaving-string` Interleaving String | 全分岐の再帰による判定と一致し、長さ不一致や片方が空のときも整合する |
| 動的計画法・探索 | `burst-balloons` Burst Balloons | 割る順番の総当たりによる最大コインと一致し、値の合計以上になる |
| ビット操作 | `single-number` ただ 1 つの数 | 奇数回（1 回）だけ現れる値と一致する |
| ビット操作 | `bitmask-subsets` ビットマスクで部分集合 | マスク順の全 2^n 個の部分集合と一致する |
| ビット操作 | `counting-bits` 1 の数を 2 進数から数え上げる | 0〜n の各値の 1 のビット数と一致する |
| ビット操作 | `number-of-1-bits` 1 のビット数 | 2 進表記の 1 の個数と一致する |
| ビット操作 | `reverse-bits` ビットの反転 | 32 ビットを左右反転した値と一致する |
| ビット操作 | `missing-number` 欠けている数 | 0〜n の総和から配列の和を引いた欠けた数と一致する |
| ビット操作 | `sum-of-two-integers` 2 整数の和（加算器） | a と b の算術和と一致する |
| ビット操作 | `reverse-integer` 整数の反転 | 桁反転した値（範囲外なら 0）と一致する |
| 数学 | `gcd-euclid` ユークリッドの互除法 | 結果は両方を割り切り、最大の公約数と一致する |
| 数学 | `extended-gcd` 拡張ユークリッド互除法（ax+by=gcd） | x*a + y*b = gcd(a, b) を満たす |
| 数学 | `sieve-primes` エラトステネスの篩 | n 以下の素数を昇順にすべて返す |
| 数学 | `fast-power` 繰り返し二乗法 | base^exp mod modulus に一致する |
| 数学 | `ncr-mod` 二項係数（mod） | C(n, r) mod M に一致する（r > n は 0） |
| 数学 | `catalan` カタラン数 | n 番目のカタラン数に一致する |
| 数学 | `matrix-power-fib` 行列累乗でフィボナッチ | F(n)（F(0)=0, F(1)=1）に一致する |
| 数学 | `rotate-image` Rotate Image | 時計回り 90 度回転の結果に一致する（in-place） |
| 数学 | `spiral-matrix` Spiral Matrix | 外周から内側へ時計回りに全要素を 1 回ずつ並べる |
| 数学 | `set-matrix-zeroes` Set Matrix Zeroes | 0 を含む行と列をすべて 0 にし、それ以外は保つ |
| 数学 | `happy-number` Happy Number | 桁の二乗和を繰り返して 1 に到達するかどうかと一致する |
| 数学 | `plus-one` Plus One | 10 進数として 1 を足した桁列に一致する |
| 数学 | `multiply-strings` Multiply Strings | 2 数（文字列）の積を 10 進文字列で返す（先頭 0 なし） |
| 数学 | `detect-squares` Detect Squares | 追加した点から数えた軸平行な正方形の数に一致する |

## 免除

免除されている教材はありません。

