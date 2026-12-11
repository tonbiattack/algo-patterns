import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Word Search II lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Word Search II",
  "summary": "Put the word list into a Trie, DFS the grid while only following directions where a Trie branch exists. Remove a word when found to avoid duplicates.",
  "pattern": "Trie + Grid DFS",
  "problem": "Given a character grid board and a word list words, return all words in words that can be formed by tracing adjacent cells up/down/left/right. The same cell may not be used twice in one search.",
  "inputSpec": "Write the grid character rows on the first lines (space-separated or contiguous), then write the words on the following line separated by spaces/commas. Example:\na b\nc d\nabd cb da",
  "outputSpec": "Return the found words comma-separated. If none are found, (none).",
  "constraints": [
    "1 ≤ rows, cols ≤ 6 (teaching examples)",
    "1 ≤ words.length ≤ 10",
    "Words are lowercase English letters",
    "The same cell cannot be reused in the same path"
  ],
  "applicability": [
    "You want to search for multiple words on the same grid at the same time.",
    "You want to prune common prefixes together (a Trie is effective).",
    "Path search that moves one character at a time to adjacent cells."
  ],
  "counterexamples": [
    "If there is only one word, a normal Word Search (DFS) is enough.",
    "If cells may be reused, the visited-state handling changes.",
    "If the board or dictionary is very large, Trie pruning and deletion must be done carefully."
  ],
  "insight": "Doing DFS separately for each word explores the same prefixes many times. Grouping them in a Trie lets you cut off immediately when \"the current string does not exist in the Trie\". Erasing a word's mark from the Trie when found also prevents duplicate output.",
  "pitfalls": [
    "If you do not erase a found word immediately, the same word is returned multiple times.",
    "Forgetting to restore the in-visit mark breaks other paths.",
    "Moving in directions with no Trie branch causes a lot of waste (pruning is the point)."
  ],
  "tags": [
    "Trie",
    "DFS",
    "Grid",
    "Backtracking"
  ],
  "presets": [
    "Basic",
    "Multiple found",
    "Not found"
  ],
  "cases": [
    "Basic",
    "Multiple found",
    "Not found",
    "1 word"
  ],
  "complexityNote": "L is the maximum word length. Trie pruning greatly reduces this in practice.",
  "bruteForceName": "Search the whole grid per word",
  "bruteForce": "Repeat grid DFS for each word. Exploration of common prefixes is duplicated.",
  "steps": {
    "Trie を構築する。単語: abd, cb, da。各ノードは次の文字への枝を持つ。": "Build the Trie. Words: abd, cb, da. Each node has branches to the next characters.",
    "開始マス (0,0)='a' から DFS。Trie の根に 'a' の枝がある。": "Start DFS from cell (0,0)='a'. The Trie root has an 'a' branch.",
    "(0,0)='a' をたどる。現在の文字列「a」。Trie に枝があるので続行。": "Follow (0,0)='a'. Current string \"a\". A Trie branch exists, so continue.",
    "(0,1)='b' をたどる。現在の文字列「ab」。Trie に枝があるので続行。": "Follow (0,1)='b'. Current string \"ab\". A Trie branch exists, so continue.",
    "「abd」は辞書の単語。見つかったリストに追加する。": "\"abd\" is a dictionary word. Add it to the found list.",
    "開始マス (1,0)='c' から DFS。Trie の根に 'c' の枝がある。": "Start DFS from cell (1,0)='c'. The Trie root has a 'c' branch.",
    "(1,0)='c' をたどる。現在の文字列「c」。Trie に枝があるので続行。": "Follow (1,0)='c'. Current string \"c\". A Trie branch exists, so continue.",
    "開始マス (1,1)='d' から DFS。Trie の根に 'd' の枝がある。": "Start DFS from cell (1,1)='d'. The Trie root has a 'd' branch.",
    "(1,1)='d' をたどる。現在の文字列「d」。Trie に枝があるので続行。": "Follow (1,1)='d'. Current string \"d\". A Trie branch exists, so continue.",
    "探索終了。見つかった単語: abd。": "Search finished. Found words: abd.",
    "Trie を構築する。単語: oat, oath, hat, ta。各ノードは次の文字への枝を持つ。": "Build the Trie. Words: oat, oath, hat, ta. Each node has branches to the next characters.",
    "開始マス (0,0)='o' から DFS。Trie の根に 'o' の枝がある。": "Start DFS from cell (0,0)='o'. The Trie root has an 'o' branch.",
    "(0,0)='o' をたどる。現在の文字列「o」。Trie に枝があるので続行。": "Follow (0,0)='o'. Current string \"o\". A Trie branch exists, so continue.",
    "(0,1)='a' をたどる。現在の文字列「oa」。Trie に枝があるので続行。": "Follow (0,1)='a'. Current string \"oa\". A Trie branch exists, so continue.",
    "開始マス (1,0)='t' から DFS。Trie の根に 't' の枝がある。": "Start DFS from cell (1,0)='t'. The Trie root has a 't' branch.",
    "(1,0)='t' をたどる。現在の文字列「t」。Trie に枝があるので続行。": "Follow (1,0)='t'. Current string \"t\". A Trie branch exists, so continue.",
    "開始マス (1,1)='h' から DFS。Trie の根に 'h' の枝がある。": "Start DFS from cell (1,1)='h'. The Trie root has an 'h' branch.",
    "(1,1)='h' をたどる。現在の文字列「h」。Trie に枝があるので続行。": "Follow (1,1)='h'. Current string \"h\". A Trie branch exists, so continue.",
    "(0,1)='a' をたどる。現在の文字列「ha」。Trie に枝があるので続行。": "Follow (0,1)='a'. Current string \"ha\". A Trie branch exists, so continue.",
    "探索終了。見つかった単語: (none)。": "Search finished. Found words: (none).",
    "Trie を構築する。単語: xyz。各ノードは次の文字への枝を持つ。": "Build the Trie. Words: xyz. Each node has branches to the next characters.",
    "Trie を構築する。単語: abd, dc。各ノードは次の文字への枝を持つ。": "Build the Trie. Words: abd, dc. Each node has branches to the next characters.",
    "「dc」は辞書の単語。見つかったリストに追加する。": "\"dc\" is a dictionary word. Add it to the found list.",
    "探索終了。見つかった単語: abd, dc。": "Search finished. Found words: abd, dc.",
    "Trie を構築する。単語: cat, at, ta。各ノードは次の文字への枝を持つ。": "Build the Trie. Words: cat, at, ta. Each node has branches to the next characters.",
    "開始マス (0,0)='c' から DFS。Trie の根に 'c' の枝がある。": "Start DFS from cell (0,0)='c'. The Trie root has a 'c' branch.",
    "(0,0)='c' をたどる。現在の文字列「c」。Trie に枝があるので続行。": "Follow (0,0)='c'. Current string \"c\". A Trie branch exists, so continue.",
    "(0,1)='a' をたどる。現在の文字列「ca」。Trie に枝があるので続行。": "Follow (0,1)='a'. Current string \"ca\". A Trie branch exists, so continue.",
    "「cat」は辞書の単語。見つかったリストに追加する。": "\"cat\" is a dictionary word. Add it to the found list.",
    "開始マス (0,1)='a' から DFS。Trie の根に 'a' の枝がある。": "Start DFS from cell (0,1)='a'. The Trie root has an 'a' branch.",
    "(0,1)='a' をたどる。現在の文字列「a」。Trie に枝があるので続行。": "Follow (0,1)='a'. Current string \"a\". A Trie branch exists, so continue.",
    "「at」は辞書の単語。見つかったリストに追加する。": "\"at\" is a dictionary word. Add it to the found list.",
    "開始マス (0,2)='t' から DFS。Trie の根に 't' の枝がある。": "Start DFS from cell (0,2)='t'. The Trie root has a 't' branch.",
    "(0,2)='t' をたどる。現在の文字列「t」。Trie に枝があるので続行。": "Follow (0,2)='t'. Current string \"t\". A Trie branch exists, so continue.",
    "「ta」は辞書の単語。見つかったリストに追加する。": "\"ta\" is a dictionary word. Add it to the found list.",
    "探索終了。見つかった単語: cat, at, ta。": "Search finished. Found words: cat, at, ta.",
    "Trie を構築する。単語: abd。各ノードは次の文字への枝を持つ。": "Build the Trie. Words: abd. Each node has branches to the next characters."
  },
  "details": {}
}
