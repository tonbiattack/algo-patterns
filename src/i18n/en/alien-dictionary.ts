import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Alien Dictionary lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Alien Dictionary",
  "summary": "Extract the first difference between adjacent words in a dictionary-sorted word list as an edge to build a character-order graph, then recover the order with topological sort.",
  "pattern": "Topological sort (character graph)",
  "problem": "You are given a list of words sorted in the lexicographic order of an alien language. Return a string representing the order of characters used in this language.\n\nIf the order is not uniquely determined, any valid answer is fine. If it is impossible (a contradiction, or an invalid ordering where a prefix comes after a longer word), return an empty string.",
  "inputSpec": "Enter words separated by spaces on one line (e.g. wrt wrf er ett rftt). Each word consists of lowercase English letters.",
  "outputSpec": "A string representing the character order. If impossible, an empty string (empty).",
  "constraints": [
    "1 <= words.length <= 10 (for visualization)",
    "1 <= words[i].length <= 20",
    "words[i] contains only lowercase English letters"
  ],
  "applicability": [
    "Ordering relations between elements are given indirectly by an ordered list.",
    "You want to turn the ordering relations into a directed graph and recover the total order as a topological order.",
    "You want to detect a contradiction (cycle) or invalid input (prefix reversal)."
  ],
  "counterexamples": [
    "If ordering constraints are given directly as numbers, you do not need to extract character differences; it becomes a normal topological sort.",
    "If all words are the same and no difference can be extracted at all, the order cannot be determined (any ordering is fine / information is insufficient).",
    "If there is a cycle, no valid order exists."
  ],
  "insight": "For two adjacent words in dictionary order, the character at the first differing position becomes the ordering constraint \"character of the earlier word -> character of the later word\". Characters after that do not participate in the comparison. If we can topologically sort the graph whose edges are all constraints, we obtain the order; if not, there is a cycle (contradiction). Also, \"ab\" coming after \"abc\" is invalid as dictionary order, so return empty.",
  "pitfalls": [
    "Break after the first difference only. Differences at the second character onward are not grounds for dictionary order.",
    "If the earlier word is a prefix of the later word but longer ([\"abc\",\"ab\"]), it is invalid. Always detect this.",
    "Adding the same edge twice throws off in-degrees. Ignore edges that already exist.",
    "If the number of confirmed characters after topological sort is less than the total number of distinct characters, there is a cycle."
  ],
  "tags": [
    "graph",
    "topological sort",
    "BFS",
    "string"
  ],
  "presets": [
    "Basic",
    "Two words",
    "Impossible (cycle)"
  ],
  "cases": [
    "Basic",
    "Two words",
    "Impossible due to cycle",
    "Impossible due to prefix"
  ],
  "complexityNote": "C is the total number of characters in all words, U is the number of distinct characters (at most 26), E is the number of constraint edges.",
  "bruteForceName": "Try all character permutations and find one with no contradiction",
  "bruteForce": "You can brute-force all permutations of U character kinds and validate each adjacent word pair, but it blows up as U grows.",
  "steps": {
    "単語に登場する全文字をグラフの頂点として登録する。": "Register every character that appears in the words as a vertex of the graph.",
    "隣り合う単語 \"wrt\" と \"wrf\" を比べて、最初に異なる文字から順序を決める。": "Compare adjacent words \"wrt\" and \"wrf\" and determine the order from the first differing character.",
    "最初の差分から 't' が 'f' より先だと分かる。辺 t->f を追加する。": "From the first difference we learn that 't' comes before 'f'. Add edge t->f.",
    "隣り合う単語 \"wrf\" と \"er\" を比べて、最初に異なる文字から順序を決める。": "Compare adjacent words \"wrf\" and \"er\" and determine the order from the first differing character.",
    "最初の差分から 'w' が 'e' より先だと分かる。辺 w->e を追加する。": "From the first difference we learn that 'w' comes before 'e'. Add edge w->e.",
    "隣り合う単語 \"er\" と \"ett\" を比べて、最初に異なる文字から順序を決める。": "Compare adjacent words \"er\" and \"ett\" and determine the order from the first differing character.",
    "最初の差分から 'r' が 't' より先だと分かる。辺 r->t を追加する。": "From the first difference we learn that 'r' comes before 't'. Add edge r->t.",
    "隣り合う単語 \"ett\" と \"rftt\" を比べて、最初に異なる文字から順序を決める。": "Compare adjacent words \"ett\" and \"rftt\" and determine the order from the first differing character.",
    "最初の差分から 'e' が 'r' より先だと分かる。辺 e->r を追加する。": "From the first difference we learn that 'e' comes before 'r'. Add edge e->r.",
    "入次数 0 の文字をキューに入れる（辞書順で安定化）。": "Put characters with in-degree 0 into the queue (stabilized by lexicographic order).",
    "キューから 'w' を取り出して順序に確定する。": "Pop 'w' from the queue and fix it in the order.",
    "辺 w->e を外すと e の入次数が 0 になった。キューに追加。": "Removing edge w->e makes e's in-degree 0. Add it to the queue.",
    "キューから 'e' を取り出して順序に確定する。": "Pop 'e' from the queue and fix it in the order.",
    "辺 e->r を外すと r の入次数が 0 になった。キューに追加。": "Removing edge e->r makes r's in-degree 0. Add it to the queue.",
    "キューから 'r' を取り出して順序に確定する。": "Pop 'r' from the queue and fix it in the order.",
    "辺 r->t を外すと t の入次数が 0 になった。キューに追加。": "Removing edge r->t makes t's in-degree 0. Add it to the queue.",
    "キューから 't' を取り出して順序に確定する。": "Pop 't' from the queue and fix it in the order.",
    "辺 t->f を外すと f の入次数が 0 になった。キューに追加。": "Removing edge t->f makes f's in-degree 0. Add it to the queue.",
    "キューから 'f' を取り出して順序に確定する。": "Pop 'f' from the queue and fix it in the order.",
    "全文字を確定できた。辞書順は \"wertf\"。": "All characters were confirmed. The dictionary order is \"wertf\".",
    "隣り合う単語 \"z\" と \"x\" を比べて、最初に異なる文字から順序を決める。": "Compare adjacent words \"z\" and \"x\" and determine the order from the first differing character.",
    "最初の差分から 'z' が 'x' より先だと分かる。辺 z->x を追加する。": "From the first difference we learn that 'z' comes before 'x'. Add edge z->x.",
    "キューから 'z' を取り出して順序に確定する。": "Pop 'z' from the queue and fix it in the order.",
    "辺 z->x を外すと x の入次数が 0 になった。キューに追加。": "Removing edge z->x makes x's in-degree 0. Add it to the queue.",
    "キューから 'x' を取り出して順序に確定する。": "Pop 'x' from the queue and fix it in the order.",
    "全文字を確定できた。辞書順は \"zx\"。": "All characters were confirmed. The dictionary order is \"zx\".",
    "隣り合う単語 \"x\" と \"z\" を比べて、最初に異なる文字から順序を決める。": "Compare adjacent words \"x\" and \"z\" and determine the order from the first differing character.",
    "最初の差分から 'x' が 'z' より先だと分かる。辺 x->z を追加する。": "From the first difference we learn that 'x' comes before 'z'. Add edge x->z.",
    "確定できた文字は 0/2。閉路があり順序を決められないので空文字列を返す。": "0/2 characters were confirmed. There is a cycle so the order cannot be determined; return an empty string.",
    "隣り合う単語 \"abc\" と \"ab\" を比べて、最初に異なる文字から順序を決める。": "Compare adjacent words \"abc\" and \"ab\" and determine the order from the first differing character.",
    "\"abc\" は \"ab\" を接頭辞として含むのに先に並んでいる。これは矛盾なので不可能。": "\"abc\" comes before \"ab\" even though it contains \"ab\" as a prefix. This is a contradiction, so it is impossible."
  },
  "details": {}
}
