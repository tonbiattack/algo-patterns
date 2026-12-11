import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Surrounded Regions",
  summary:
    "A problem of turning surrounded O's into X's. Instead of searching inside, mark O's connected to the border as safe, then flip only the rest.",
  pattern: "Boundary DFS — Keep in Reverse",
  problem:
    "You are given a board made of X and O. Flip regions of O that are completely surrounded by X in the four directions (up, down, left, right) into X. O's that touch the border (and O's connected to a border O) must not be flipped.",
  inputSpec:
    "Separate rows by newlines or \"/\" or \";\". Each row is a sequence of X and O. Example: XXXX / XOOX / XXOX / XOXX",
  outputSpec:
    "Return the flipped board as a string with rows joined by \"/\".",
  constraints: [
    "1 ≤ rows, cols ≤ 8",
    "Each cell is X or O",
    "Connectivity is four directions (diagonals not included)",
  ],
  applicability: [
    "You want to change only what is \"surrounded\", but judging the inside is hard",
    "You can first exclude elements reachable from the border",
    "You want to split connected regions on a grid into two kinds (safe / surrounded)",
  ],
  counterexamples: [
    "If diagonals are considered part of the same region, you need to change adjacency to 8 directions",
    "If the surround check depends on multiple conditions beyond X/O, the marking condition changes",
    "If you only want to judge without modifying the board, the flip phase is unnecessary",
  ],
  insight:
    "Searching directly for surrounded O's is awkward because you must judge whether they can really escape to the outside. Conversely, O's reachable from O's on the border are definitely safe. Mark the safe ones first, then turn only the remaining O's into X.",
  pitfalls: [
    "Forgetting to use all four border edges as starting points causes safe O's to be flipped by mistake",
    "Forgetting to restore the marker symbol (S/#) back to O at the end",
    "Starting DFS from the inside tends to make the border-reachability check complicated",
  ],
  tags: ["Grid", "DFS", "BFS", "Boundary conditions"],
  presets: ["Basic", "No surrounded region", "Center is surrounded"],
  cases: ["Basic", "No surrounded region", "Center is surrounded", "All O"],
  complexityNote:
    "Each cell is visited at most a constant number of times. The queue/stack becomes the whole board in the worst case.",
  bruteForceName: "Search border reachability from each O separately",
  bruteForce:
    "Checking \"can it reach the border?\" separately for each O examines the same region many times. Flooding once from the border is simpler and faster.",
  steps: {
    "囲まれた O だけを X にしたい。境界から到達できる O は安全なので先に印を付ける。":
      "We want to turn only surrounded O's into X. O's reachable from the border are safe, so mark them first.",
    "境界の (3,1) から DFS/BFS で安全な O を S に印付けする。":
      "From border cell (3,1), mark safe O's as S using DFS/BFS.",
    "(3,1) を起点に 4 方向を調べる。":
      "Check the 4 directions starting from (3,1).",
    "境界から到達できる O はすべて S になった。残る O は囲まれている。":
      "All O's reachable from the border have become S. The remaining O's are surrounded.",
    "(1,1) は囲まれた O なので X に反転する。":
      "(1,1) is a surrounded O, so flip it to X.",
    "(1,2) は囲まれた O なので X に反転する。":
      "(1,2) is a surrounded O, so flip it to X.",
    "(2,2) は囲まれた O なので X に反転する。":
      "(2,2) is a surrounded O, so flip it to X.",
    "(3,1) は安全な S なので O に戻す。":
      "(3,1) is a safe S, so restore it to O.",
    "反転が終わった。境界につながらない O だけが X になっている。":
      "Flipping is done. Only O's not connected to the border have become X.",
    "境界の (0,0) から DFS/BFS で安全な O を S に印付けする。":
      "From border cell (0,0), mark safe O's as S using DFS/BFS.",
    "(0,0) を起点に 4 方向を調べる。":
      "Check the 4 directions starting from (0,0).",
    "(1,0) は境界とつながる O。S にしてキューへ追加。":
      "(1,0) is an O connected to the border. Mark it S and add it to the queue.",
    "(0,1) は境界とつながる O。S にしてキューへ追加。":
      "(0,1) is an O connected to the border. Mark it S and add it to the queue.",
    "(1,0) を起点に 4 方向を調べる。":
      "Check the 4 directions starting from (1,0).",
    "(0,1) を起点に 4 方向を調べる。":
      "Check the 4 directions starting from (0,1).",
    "(0,0) は安全な S なので O に戻す。":
      "(0,0) is a safe S, so restore it to O.",
    "(0,1) は安全な S なので O に戻す。":
      "(0,1) is a safe S, so restore it to O.",
    "(1,0) は安全な S なので O に戻す。":
      "(1,0) is a safe S, so restore it to O.",
    "(1,1) は境界とつながる O。S にしてキューへ追加。":
      "(1,1) is an O connected to the border. Mark it S and add it to the queue.",
    "(1,1) を起点に 4 方向を調べる。":
      "Check the 4 directions starting from (1,1).",
    "(1,1) は安全な S なので O に戻す。":
      "(1,1) is a safe S, so restore it to O.",
  },
  details: {},
};

