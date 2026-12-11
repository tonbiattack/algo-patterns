import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the LCA (binary lifting) lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "LCA with Binary Lifting",
  "summary": "Precompute a table of ancestors 2^k steps up, then align the depths of two nodes and lift them together to find their lowest common ancestor.",
  "pattern": "LCA — Binary Lifting",
  "problem": "In a rooted tree, we want the lowest common ancestor (LCA: the deepest node that is an ancestor of both u and v) of two nodes u and v. Given an array of each node's parent (the root is -1) and a query (u, v), return the LCA node index using binary lifting.",
  "inputSpec": "Enter in the form \"parent array | u, v\". The parent array lists the parent of nodes 0..n-1 in order, and the root is -1. Example: -1, 0, 0, 1, 1, 2, 2, 5 | 4, 6",
  "outputSpec": "Return the LCA node index as an integer.",
  "constraints": [
    "2 ≤ number of nodes ≤ 12",
    "The parent array forms a rooted tree with exactly one root",
    "No cycles and no disconnected components",
    "u and v are between 0 and n-1"
  ],
  "applicability": [
    "You want to repeatedly find the common ancestor or distance of two nodes in a rooted tree.",
    "The tree is static and there are multiple queries (so the O(n log n) preprocessing pays off).",
    "You want to bundle jumps up to ancestors in units of 2^k."
  ],
  "counterexamples": [
    "If the graph is not a tree (has a cycle or is disconnected), the LCA assumption breaks down.",
    "If the tree shape changes (edges added or removed), static binary lifting must be rebuilt.",
    "If there is only one query, the naive method of following parents is simple and sufficient."
  ],
  "insight": "Any lift distance can be decomposed into a sum of powers of two. If we store up[v][k] = \"the ancestor 2^k steps above v\", then both aligning depths and \"jumping together to just below the LCA\" take only O(log n) jumps.",
  "pitfalls": [
    "If you do not align depths first, the simultaneous-jump check goes wrong.",
    "In the simultaneous jump, jump only while the ancestors are \"not the same\". Jumping until they become the same overshoots past the LCA.",
    "The 2^k entry in up uses 2^(k-1) twice (doubling). When mid is -1, keep it as -1."
  ],
  "tags": [
    "Tree",
    "LCA",
    "Binary Lifting",
    "Doubling"
  ],
  "presets": [
    "Basic",
    "Same node (boundary)"
  ],
  "cases": [
    "Basic",
    "Same node (boundary)",
    "One is an ancestor",
    "Opposite ends of a chain"
  ],
  "complexityNote": "The up table holds n × log n entries.",
  "bruteForceName": "Climb parent pointers one step at a time",
  "bruteForce": "Lift the deeper node one step at a time to align depths, then lift both one step at a time together. On a skewed tree this costs O(n) per query.",
  "steps": {
    "頂点数 n=8、持ち上げ段数 LOG=3。up テーブルと depth 配列を用意する。": "Number of nodes n=8, lift levels LOG=3. Prepare the up table and the depth array.",
    "up[i][0] に親を入れる（1 個上の祖先）。根の親は -1。": "Store the parent in up[i][0] (the ancestor 1 step up). The root's parent is -1.",
    "BFS で根 0 から各頂点の深さ depth を求める。": "Compute each node's depth from root 0 by BFS.",
    "各頂点の depth が確定した。depth = [0, 1, 1, 2, 2, 2, 2, 3]。": "The depth of every node is determined. depth = [0, 1, 1, 2, 2, 2, 2, 3].",
    "k=1（2^1 個上）を埋める。up[i][1] = up[ up[i][0] ][0]。": "Fill k=1 (2^1 steps up). up[i][1] = up[ up[i][0] ][0].",
    "k=2（2^2 個上）を埋める。up[i][2] = up[ up[i][1] ][1]。": "Fill k=2 (2^2 steps up). up[i][2] = up[ up[i][1] ][1].",
    "問い合わせ LCA(4, 6) を解く。まず深い方を浅い方に合わせる。": "Solve query LCA(4, 6). First align the deeper node with the shallower one.",
    "深さの差 diff = depth[u] - depth[v] = 0。u を diff だけ持ち上げる。": "Depth difference diff = depth[u] - depth[v] = 0. Lift u by diff.",
    "深さを揃えた結果: u=4, v=6。": "After aligning depths: u=4, v=6.",
    "k=2: up[u][k]=-1, up[v][k]=-1 は同じか到達不能。飛び越すと LCA を通り過ぎるので動かさない。": "k=2: up[u][k]=-1, up[v][k]=-1 are the same or unreachable. Jumping would overshoot the LCA, so do not move.",
    "k=1: up[u][k]=0, up[v][k]=0 は同じか到達不能。飛び越すと LCA を通り過ぎるので動かさない。": "k=1: up[u][k]=0, up[v][k]=0 are the same or unreachable. Jumping would overshoot the LCA, so do not move.",
    "k=0: up[u][k]=1, up[v][k]=2 は異なるので、まだ LCA より下。2 つとも持ち上げる。": "k=0: up[u][k]=1, up[v][k]=2 are different, so we are still below the LCA. Lift both.",
    "いま u と v は LCA の直下にいる。親 up[u][0] = 0 が LCA。": "Now u and v are just below the LCA. The parent up[u][0] = 0 is the LCA.",
    "頂点数 n=5、持ち上げ段数 LOG=3。up テーブルと depth 配列を用意する。": "Number of nodes n=5, lift levels LOG=3. Prepare the up table and the depth array.",
    "各頂点の depth が確定した。depth = [0, 1, 1, 2, 2]。": "The depth of every node is determined. depth = [0, 1, 1, 2, 2].",
    "問い合わせ LCA(3, 3) を解く。まず深い方を浅い方に合わせる。": "Solve query LCA(3, 3). First align the deeper node with the shallower one.",
    "深さを揃えた結果: u=3, v=3。": "After aligning depths: u=3, v=3.",
    "u と v が同じ頂点 3 になった。これが LCA。": "u and v became the same node 3. This is the LCA.",
    "問い合わせ LCA(1, 4) を解く。まず深い方を浅い方に合わせる。": "Solve query LCA(1, 4). First align the deeper node with the shallower one.",
    "depth[u] < depth[v] だったので u と v を入れ替え、u を深い方にする。": "Since depth[u] < depth[v], swap u and v so that u is the deeper one.",
    "深さの差 diff = depth[u] - depth[v] = 1。u を diff だけ持ち上げる。": "Depth difference diff = depth[u] - depth[v] = 1. Lift u by diff.",
    "diff の bit 0（2^0）が立っているので u を 4 から 1 へ持ち上げる。": "Bit 0 of diff (2^0) is set, so lift u from 4 to 1.",
    "深さを揃えた結果: u=1, v=1。": "After aligning depths: u=1, v=1.",
    "u と v が同じ頂点 1 になった。これが LCA。": "u and v became the same node 1. This is the LCA.",
    "各頂点の depth が確定した。depth = [0, 1, 2, 3, 4]。": "The depth of every node is determined. depth = [0, 1, 2, 3, 4].",
    "問い合わせ LCA(4, 2) を解く。まず深い方を浅い方に合わせる。": "Solve query LCA(4, 2). First align the deeper node with the shallower one.",
    "深さの差 diff = depth[u] - depth[v] = 2。u を diff だけ持ち上げる。": "Depth difference diff = depth[u] - depth[v] = 2. Lift u by diff.",
    "diff の bit 1（2^1）が立っているので u を 4 から 2 へ持ち上げる。": "Bit 1 of diff (2^1) is set, so lift u from 4 to 2.",
    "深さを揃えた結果: u=2, v=2。": "After aligning depths: u=2, v=2.",
    "u と v が同じ頂点 2 になった。これが LCA。": "u and v became the same node 2. This is the LCA."
  },
  "details": {}
}
