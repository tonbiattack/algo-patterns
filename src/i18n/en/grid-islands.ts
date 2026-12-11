import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Number of Islands (Grid) lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Number of Islands in a Grid",
  "summary": "Treat connected land cells on a grid as an island using 4-directional adjacency, and count islands by BFS from unvisited land.",
  "pattern": "Grid BFS — connected components",
  "problem": "A map is given as a grid of 0 (sea) and 1 (land). When a group of land cells connected up, down, left, and right counts as one island, how many islands are there?\n\nA string representing the 0/1 matrix is given. Return the number of islands.",
  "inputSpec": "Separate rows by newlines or \"/\", and write each row as a sequence of 0s and 1s. Example: 11000/11000/00100/00011",
  "outputSpec": "Return the number of islands as an integer.",
  "constraints": [
    "1 ≤ number of rows/columns ≤ 8",
    "Each cell is 0 or 1",
    "Connectivity is up/down/left/right (diagonals are not included)"
  ],
  "applicability": [
    "You want to count the number of connected regions on a grid.",
    "Adjacency is defined by the 4 directions up/down/left/right.",
    "You can prevent double counting by marking visited cells."
  ],
  "counterexamples": [
    "If diagonals are also considered the same island, you need to change to 8 directions.",
    "If the problem asks for island area or perimeter, the inside of the count changes.",
    "For huge grids in languages with limited recursion depth, BFS or an explicit stack is safer."
  ],
  "insight": "The moment you find an unvisited land cell, you have discovered one island. If you then mark every land cell reachable from there as visited, you will not count the same island twice. This is graph connected-component counting applied to a grid.",
  "pitfalls": [
    "If you forget to mark visited, you count the same island many times (or loop forever).",
    "Mix up the definition of adjacency, such as looking at diagonals or missing them.",
    "If the implementation overwrites the grid destructively, copy it when the original data is needed."
  ],
  "tags": [
    "Grid",
    "BFS",
    "DFS",
    "Connected Components"
  ],
  "presets": [
    "Basic",
    "No islands"
  ],
  "cases": [
    "Basic",
    "No islands",
    "All connected",
    "Single cell"
  ],
  "complexityNote": "Each cell is visited only a constant number of times. In the worst case the queue holds the whole island.",
  "bruteForceName": "Rescan the whole grid each time to find the same island",
  "bruteForce": "Checking unvisited status by scanning everything each time is wasteful. Painting once with a visited flag makes it linear.",
  "steps": {
    "グリッドを上から順に走査する。1 を見つけたら新しい島として BFS で塗りつぶす。": "Scan the grid from top to bottom. When a 1 is found, flood-fill it with BFS as a new island.",
    "セル (0,0) を確認する。値は '1'。": "Check cell (0,0). The value is '1'.",
    "(0,0) は未訪問の陸。島の数を 1 に増やして BFS を始める。": "(0,0) is unvisited land. Increase the island count to 1 and start BFS.",
    "(0,0) を訪問済み（2）にしてキューに入れる。": "Mark (0,0) as visited (2) and put it in the queue.",
    "キューから (0,0) を取り出し、4 方向を調べる。": "Pop (0,0) from the queue and check 4 directions.",
    "(1,0) は陸なので訪問済みにしてキューへ追加。": "(1,0) is land, so mark it visited and add it to the queue.",
    "(0,1) は陸なので訪問済みにしてキューへ追加。": "(0,1) is land, so mark it visited and add it to the queue.",
    "キューから (1,0) を取り出し、4 方向を調べる。": "Pop (1,0) from the queue and check 4 directions.",
    "(1,1) は陸なので訪問済みにしてキューへ追加。": "(1,1) is land, so mark it visited and add it to the queue.",
    "キューから (0,1) を取り出し、4 方向を調べる。": "Pop (0,1) from the queue and check 4 directions.",
    "キューから (1,1) を取り出し、4 方向を調べる。": "Pop (1,1) from the queue and check 4 directions.",
    "この島の BFS が終わった。": "BFS for this island finished.",
    "セル (0,1) を確認する。値は '2'。": "Check cell (0,1). The value is '2'.",
    "セル (0,2) を確認する。値は '0'。": "Check cell (0,2). The value is '0'.",
    "セル (0,3) を確認する。値は '0'。": "Check cell (0,3). The value is '0'.",
    "セル (0,4) を確認する。値は '0'。": "Check cell (0,4). The value is '0'.",
    "セル (1,0) を確認する。値は '2'。": "Check cell (1,0). The value is '2'.",
    "セル (1,1) を確認する。値は '2'。": "Check cell (1,1). The value is '2'.",
    "セル (1,2) を確認する。値は '0'。": "Check cell (1,2). The value is '0'.",
    "セル (1,3) を確認する。値は '0'。": "Check cell (1,3). The value is '0'.",
    "セル (1,4) を確認する。値は '0'。": "Check cell (1,4). The value is '0'.",
    "セル (2,0) を確認する。値は '0'。": "Check cell (2,0). The value is '0'.",
    "セル (2,1) を確認する。値は '0'。": "Check cell (2,1). The value is '0'.",
    "セル (2,2) を確認する。値は '1'。": "Check cell (2,2). The value is '1'.",
    "(2,2) は未訪問の陸。島の数を 2 に増やして BFS を始める。": "(2,2) is unvisited land. Increase the island count to 2 and start BFS.",
    "(2,2) を訪問済み（2）にしてキューに入れる。": "Mark (2,2) as visited (2) and put it in the queue.",
    "キューから (2,2) を取り出し、4 方向を調べる。": "Pop (2,2) from the queue and check 4 directions.",
    "セル (2,3) を確認する。値は '0'。": "Check cell (2,3). The value is '0'.",
    "セル (2,4) を確認する。値は '0'。": "Check cell (2,4). The value is '0'.",
    "セル (3,0) を確認する。値は '0'。": "Check cell (3,0). The value is '0'.",
    "セル (3,1) を確認する。値は '0'。": "Check cell (3,1). The value is '0'.",
    "セル (3,2) を確認する。値は '0'。": "Check cell (3,2). The value is '0'.",
    "セル (3,3) を確認する。値は '1'。": "Check cell (3,3). The value is '1'.",
    "(3,3) は未訪問の陸。島の数を 3 に増やして BFS を始める。": "(3,3) is unvisited land. Increase the island count to 3 and start BFS.",
    "(3,3) を訪問済み（2）にしてキューに入れる。": "Mark (3,3) as visited (2) and put it in the queue.",
    "キューから (3,3) を取り出し、4 方向を調べる。": "Pop (3,3) from the queue and check 4 directions.",
    "(3,4) は陸なので訪問済みにしてキューへ追加。": "(3,4) is land, so mark it visited and add it to the queue.",
    "キューから (3,4) を取り出し、4 方向を調べる。": "Pop (3,4) from the queue and check 4 directions.",
    "セル (3,4) を確認する。値は '2'。": "Check cell (3,4). The value is '2'.",
    "走査が終わった。島の数は 3。": "Scan finished. The number of islands is 3.",
    "セル (0,0) を確認する。値は '0'。": "Check cell (0,0). The value is '0'.",
    "セル (0,1) を確認する。値は '0'。": "Check cell (0,1). The value is '0'.",
    "セル (1,0) を確認する。値は '0'。": "Check cell (1,0). The value is '0'.",
    "セル (1,1) を確認する。値は '0'。": "Check cell (1,1). The value is '0'.",
    "走査が終わった。島の数は 0。": "Scan finished. The number of islands is 0.",
    "(2,0) は陸なので訪問済みにしてキューへ追加。": "(2,0) is land, so mark it visited and add it to the queue.",
    "(0,2) は陸なので訪問済みにしてキューへ追加。": "(0,2) is land, so mark it visited and add it to the queue.",
    "キューから (2,0) を取り出し、4 方向を調べる。": "Pop (2,0) from the queue and check 4 directions.",
    "(2,1) は陸なので訪問済みにしてキューへ追加。": "(2,1) is land, so mark it visited and add it to the queue.",
    "キューから (0,2) を取り出し、4 方向を調べる。": "Pop (0,2) from the queue and check 4 directions.",
    "(1,2) は陸なので訪問済みにしてキューへ追加。": "(1,2) is land, so mark it visited and add it to the queue.",
    "キューから (2,1) を取り出し、4 方向を調べる。": "Pop (2,1) from the queue and check 4 directions.",
    "(2,2) は陸なので訪問済みにしてキューへ追加。": "(2,2) is land, so mark it visited and add it to the queue.",
    "キューから (1,2) を取り出し、4 方向を調べる。": "Pop (1,2) from the queue and check 4 directions.",
    "セル (0,2) を確認する。値は '2'。": "Check cell (0,2). The value is '2'.",
    "セル (1,2) を確認する。値は '2'。": "Check cell (1,2). The value is '2'.",
    "セル (2,0) を確認する。値は '2'。": "Check cell (2,0). The value is '2'.",
    "セル (2,1) を確認する。値は '2'。": "Check cell (2,1). The value is '2'.",
    "セル (2,2) を確認する。値は '2'。": "Check cell (2,2). The value is '2'.",
    "走査が終わった。島の数は 1。": "Scan finished. The number of islands is 1."
  },
  "details": {}
}
