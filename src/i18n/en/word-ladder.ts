import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Word Ladder lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Word Ladder Shortest Transformation",
  "summary": "Treat words that differ by one character as a graph and use BFS to find the shortest transformation length.",
  "pattern": "Word ladder — BFS",
  "problem": "You want to change the word begin into end by changing one character at a time. Every word that appears during the transformation must be in the dictionary (wordList).\n\nGiven begin, end, and wordList, return the length of the shortest transformation sequence that includes begin. If it cannot be reached, return 0.",
  "inputSpec": "Format: \"begin | end | word list\". The word list is comma-separated. Example: hit | cog | hot,dot,dog,lot,log,cog",
  "outputSpec": "The length of the shortest transformation sequence (including begin). 0 if unreachable.",
  "constraints": [
    "1 ≤ word length ≤ 6",
    "Words consist of lowercase English letters",
    "The word list has at most 12 words (for the diagram)",
    "begin and end have the same length"
  ],
  "applicability": [
    "Shortest path on an implicit graph where states are connected by \"one-move\" adjacency.",
    "All edge costs are 1, so BFS guarantees the shortest path.",
    "You need the shortest number of steps, not just reachability."
  ],
  "counterexamples": [
    "If end is not in the dictionary, the answer is 0 (by this problem's definition).",
    "If you can change multiple characters in one move, or costs differ, the BFS assumption breaks down.",
    "If the dictionary is very large, you should not enumerate all neighbors; instead generate neighbors by replacing one character and looking them up in the dictionary (the code uses that form)."
  ],
  "insight": "If we treat \"differ by one character\" as an edge, each word becomes a node in an undirected graph. For shortest paths with equal edge weights, the distance found by BFS on first arrival is already the shortest. Removing visited words from the dictionary prevents revisits.",
  "pitfalls": [
    "Reject the case where end is not in wordList up front.",
    "Do not restore visited entries (in shortest-path BFS, the first visit gives the shortest distance).",
    "Do not confuse \"number of transformations\" with \"number of words\" (this lesson uses the number of words)."
  ],
  "tags": [
    "BFS",
    "Graph",
    "Shortest Path",
    "String"
  ],
  "presets": [
    "Basic",
    "Unreachable"
  ],
  "cases": [
    "Basic",
    "Unreachable",
    "One step",
    "Same word"
  ],
  "complexityNote": "M is the number of words and L is the word length. Generating neighbors by character replacement gives O(M * L * 26).",
  "bruteForceName": "Explore all transformation sequences with DFS",
  "bruteForce": "Following every path visits the same states over and over and blows up. BFS fixes each state once at its shortest distance.",
  "steps": {
    "1 文字だけ違う単語同士を辺でつなぐ。最短変形はこの無向グラフの最短路。": "Connect words that differ by only one character with an edge. The shortest transformation is a shortest path in this undirected graph.",
    "begin「hit」を距離 0 でキューに入れる。": "Put begin \"hit\" into the queue at distance 0.",
    "キューから「hit」を取り出す（距離 0）。": "Pop \"hit\" from the queue (distance 0).",
    "「hot」は未訪問。距離 1 でキューに追加。": "\"hot\" is unvisited. Add it to the queue at distance 1.",
    "キューから「hot」を取り出す（距離 1）。": "Pop \"hot\" from the queue (distance 1).",
    "「dot」は未訪問。距離 2 でキューに追加。": "\"dot\" is unvisited. Add it to the queue at distance 2.",
    "「lot」は未訪問。距離 2 でキューに追加。": "\"lot\" is unvisited. Add it to the queue at distance 2.",
    "キューから「dot」を取り出す（距離 2）。": "Pop \"dot\" from the queue (distance 2).",
    "「dog」は未訪問。距離 3 でキューに追加。": "\"dog\" is unvisited. Add it to the queue at distance 3.",
    "キューから「lot」を取り出す（距離 2）。": "Pop \"lot\" from the queue (distance 2).",
    "「log」は未訪問。距離 3 でキューに追加。": "\"log\" is unvisited. Add it to the queue at distance 3.",
    "キューから「dog」を取り出す（距離 3）。": "Pop \"dog\" from the queue (distance 3).",
    "「cog」は未訪問。距離 4 でキューに追加。": "\"cog\" is unvisited. Add it to the queue at distance 4.",
    "キューから「log」を取り出す（距離 3）。": "Pop \"log\" from the queue (distance 3).",
    "キューから「cog」を取り出す（距離 4）。": "Pop \"cog\" from the queue (distance 4).",
    "end「cog」に到達した。最短変形回数は 4。": "Reached end \"cog\". The shortest number of transformations is 4.",
    "変形回数は 4、単語数（begin を含む）は 5。": "The number of transformations is 4, and the number of words (including begin) is 5.",
    "end「cog」が単語リストに無いので到達不能。0 を返す。": "end \"cog\" is not in the word list, so it is unreachable. Return 0.",
    "begin「hot」を距離 0 でキューに入れる。": "Put begin \"hot\" into the queue at distance 0.",
    "キューから「hot」を取り出す（距離 0）。": "Pop \"hot\" from the queue (distance 0).",
    "「dot」は未訪問。距離 1 でキューに追加。": "\"dot\" is unvisited. Add it to the queue at distance 1.",
    "キューから「dot」を取り出す（距離 1）。": "Pop \"dot\" from the queue (distance 1).",
    "end「dot」に到達した。最短変形回数は 1。": "Reached end \"dot\". The shortest number of transformations is 1.",
    "変形回数は 1、単語数（begin を含む）は 2。": "The number of transformations is 1, and the number of words (including begin) is 2.",
    "begin「same」を距離 0 でキューに入れる。": "Put begin \"same\" into the queue at distance 0.",
    "キューから「same」を取り出す（距離 0）。": "Pop \"same\" from the queue (distance 0).",
    "end「same」に到達した。最短変形回数は 0。": "Reached end \"same\". The shortest number of transformations is 0.",
    "変形回数は 0、単語数（begin を含む）は 1。": "The number of transformations is 0, and the number of words (including begin) is 1."
  },
  "details": {}
}
