import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Group Anagrams lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Group Anagrams",
  "summary": "Use the sorted signature as a key to group anagrams together.",
  "pattern": "Hash Map — grouping by signature",
  "problem": "You are given an array of lowercase English words words. Group words that become equal when rearranged (anagrams) and return them as an array of groups. The output must be a JSON string where each group is sorted in lexicographic order, and the groups themselves are also sorted in lexicographic order by their first word.",
  "inputSpec": "Give the words on one line, separated by commas or spaces. Example: eat, tea, tan, ate, nat, bat",
  "outputSpec": "A JSON string of the grouped result (e.g. [[\"ant\",\"nat\"],[\"ate\",\"eat\",\"tea\"],[\"bat\"]]).",
  "constraints": [
    "1 ≤ words.length ≤ 10^4 (up to 10 in the diagram)",
    "1 ≤ length of each word ≤ 100 (up to 12 characters in the diagram)",
    "Words consist only of lowercase English letters a-z"
  ],
  "applicability": [
    "You want to classify elements by the equivalence relation \"same when rearranged\".",
    "You can create a normalized key (signature) for each word.",
    "Only group membership is needed, and the original order does not matter."
  ],
  "counterexamples": [
    "If you want to treat uppercase/lowercase or accents as the same, you need a normalization rule before creating the signature.",
    "If words are very long, a character-frequency signature O(k) can be better than a sorted signature O(k log k)."
  ],
  "insight": "Anagrams become the same string (signature) when their characters are sorted. If you use the signature as the key of a hash map, words in the same group naturally fall into the same bucket.",
  "pitfalls": [
    "If the output order is not specified in the problem, comparison becomes difficult. In this lesson, we return a fixed order.",
    "To avoid mutating the original word, make the signature from a copy.",
    "An empty string can also be valid input (in this lesson's constraints, it is at least 1 character)."
  ],
  "tags": [
    "Hash Map",
    "String",
    "Anagram"
  ],
  "presets": [
    "Basic",
    "Same word only",
    "All different"
  ],
  "cases": [
    "Basic",
    "Just one",
    "Nearly empty boundary",
    "All different"
  ],
  "complexityNote": "n is the number of words, k is the maximum word length. With a frequency signature, it is O(n*k).",
  "bruteForceName": "Compare all pairs",
  "bruteForce": "Compare unclassified words against each other by sorting and comparing them every time. The same comparisons are repeated, and it becomes slow as the number grows.",
  "steps": {
    "アナグラム（並べ替えると同じになる語）をまとめるための map を用意する。": "Prepare a map to group anagrams (words that become the same when rearranged).",
    "words[0] = \"eat\" を見る。": "Look at words[0] = \"eat\".",
    "文字を並べ替えた署名 key = \"aet\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"aet\". The same key means an anagram.",
    "key \"aet\" は初めてなので、新しいグループを作る。": "key \"aet\" is seen for the first time, so create a new group.",
    "words[1] = \"tea\" を見る。": "Look at words[1] = \"tea\".",
    "key \"aet\" のグループがあるので \"tea\" を追加する。": "A group for key \"aet\" exists, so add \"tea\" to it.",
    "words[2] = \"tan\" を見る。": "Look at words[2] = \"tan\".",
    "文字を並べ替えた署名 key = \"ant\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"ant\". The same key means an anagram.",
    "key \"ant\" は初めてなので、新しいグループを作る。": "key \"ant\" is seen for the first time, so create a new group.",
    "words[3] = \"ate\" を見る。": "Look at words[3] = \"ate\".",
    "key \"aet\" のグループがあるので \"ate\" を追加する。": "A group for key \"aet\" exists, so add \"ate\" to it.",
    "words[4] = \"nat\" を見る。": "Look at words[4] = \"nat\".",
    "key \"ant\" のグループがあるので \"nat\" を追加する。": "A group for key \"ant\" exists, so add \"nat\" to it.",
    "words[5] = \"bat\" を見る。": "Look at words[5] = \"bat\".",
    "文字を並べ替えた署名 key = \"abt\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"abt\". The same key means an anagram.",
    "key \"abt\" は初めてなので、新しいグループを作る。": "key \"abt\" is seen for the first time, so create a new group.",
    "各グループ内をソートし、グループも先頭語でソートして出力を確定する。": "Sort within each group, and also sort the groups by their first word to finalize the output.",
    "words[0] = \"abc\" を見る。": "Look at words[0] = \"abc\".",
    "文字を並べ替えた署名 key = \"abc\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"abc\". The same key means an anagram.",
    "key \"abc\" は初めてなので、新しいグループを作る。": "key \"abc\" is seen for the first time, so create a new group.",
    "words[1] = \"bca\" を見る。": "Look at words[1] = \"bca\".",
    "key \"abc\" のグループがあるので \"bca\" を追加する。": "A group for key \"abc\" exists, so add \"bca\" to it.",
    "words[2] = \"cab\" を見る。": "Look at words[2] = \"cab\".",
    "key \"abc\" のグループがあるので \"cab\" を追加する。": "A group for key \"abc\" exists, so add \"cab\" to it.",
    "words[0] = \"a\" を見る。": "Look at words[0] = \"a\".",
    "文字を並べ替えた署名 key = \"a\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"a\". The same key means an anagram.",
    "key \"a\" は初めてなので、新しいグループを作る。": "key \"a\" is seen for the first time, so create a new group.",
    "words[1] = \"b\" を見る。": "Look at words[1] = \"b\".",
    "文字を並べ替えた署名 key = \"b\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"b\". The same key means an anagram.",
    "key \"b\" は初めてなので、新しいグループを作る。": "key \"b\" is seen for the first time, so create a new group.",
    "words[2] = \"c\" を見る。": "Look at words[2] = \"c\".",
    "文字を並べ替えた署名 key = \"c\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"c\". The same key means an anagram.",
    "key \"c\" は初めてなので、新しいグループを作る。": "key \"c\" is seen for the first time, so create a new group.",
    "words[0] = \"ab\" を見る。": "Look at words[0] = \"ab\".",
    "文字を並べ替えた署名 key = \"ab\" を作る。同じ key ならアナグラム。": "Create the sorted-character signature key = \"ab\". The same key means an anagram.",
    "key \"ab\" は初めてなので、新しいグループを作る。": "key \"ab\" is seen for the first time, so create a new group.",
    "words[1] = \"ba\" を見る。": "Look at words[1] = \"ba\".",
    "key \"ab\" のグループがあるので \"ba\" を追加する。": "A group for key \"ab\" exists, so add \"ba\" to it."
  },
  "details": {}
}
