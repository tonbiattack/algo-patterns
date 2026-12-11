import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Count Prefixes with a Trie",
  summary:
    "Insert words into a tree character by character, sharing common prefixes. The pass count at the prefix node is the answer.",
  pattern: "Trie — Prefix Tree",
  problem:
    "You want to register words in a dictionary and check how many words start with a given prefix.\n\nGiven a list of words and a prefix, insert all words into a Trie and return the number of words that start with that prefix.",
  inputSpec:
    'Input in the form "word list | prefix". Words are lowercase English letters, comma-separated. Example: apple, app, ape | ap',
  outputSpec: "Return the number of words that start with the prefix as an integer.",
  constraints: [
    "1 ≤ number of words ≤ 10",
    "Each word consists of lowercase English letters a-z, 1 to 10 characters",
    "The prefix consists of lowercase English letters a-z, at least 1 character",
  ],
  applicability: [
    "When you perform prefix searches repeatedly over many strings.",
    "When you want to save memory or comparisons by sharing common leading parts.",
    "When you want to quickly get completion candidate counts or existence checks.",
  ],
  counterexamples: [
    "If there are only a few words and only one search, linearly scanning an array is simpler to implement.",
    "If you want to search for a substring (middle match), a Trie assumes matching from the beginning. You need a different structure such as a suffix tree.",
    "If case or Unicode normalization is involved, you must decide how to handle characters first, or nodes will split.",
  ],
  insight:
    "A Trie shares the same prefix as a single path. If you increment the count of nodes passed during insertion, the count at the prefix node when you reach it is the number of words starting with that prefix. Insertion and search for each word are proportional to its length, avoiding brute-force comparisons over all words.",
  pitfalls: [
    "A node's count is the number of words that passed through this path. Keeping it separately from the end flag makes counting easier.",
    "If the same word can appear multiple times, the way you increment count changes (this lesson assumes no duplicates).",
    "If a child is not found midway through the prefix, return 0 immediately. Only after traversing to the end do you return the count.",
  ],
  tags: ["Trie", "String", "Prefix", "Tree"],
  presets: ["Basic", "No match", "Includes exact match"],
  cases: ["Basic", "No match", "Includes exact match", "1 character"],
  complexityNote:
    "Insertion processes 1 node per character; search traverses only the length of the prefix.",
  bruteForceName: "Compare the beginning of each word every time with string comparison",
  bruteForce:
    "Apply startsWith to all words on every search. Sufficient for a single search, but repeats the same comparisons as searches increase. A Trie pays insertion cost to make searches cheaper.",
  steps: {
    "空の Trie（root）を用意する。単語を 1 文字ずつ挿入していく。":
      "Prepare an empty Trie (root). Insert words one character at a time.",
    "単語 \"apple\" の挿入を始める。root からたどる。":
      'Start inserting the word "apple". Traverse from root.',
    "文字 'a' の子ノードが無いので新しく作る。":
      "There is no child node for character 'a', so create a new one.",
    "ノード \"a\" の通過数を 1 に増やす。":
      'Increase the pass count of node "a" to 1.',
    "文字 'p' の子ノードが無いので新しく作る。":
      "There is no child node for character 'p', so create a new one.",
    "ノード \"ap\" の通過数を 1 に増やす。":
      'Increase the pass count of node "ap" to 1.',
    "ノード \"app\" の通過数を 1 に増やす。":
      'Increase the pass count of node "app" to 1.',
    "文字 'l' の子ノードが無いので新しく作る。":
      "There is no child node for character 'l', so create a new one.",
    "ノード \"appl\" の通過数を 1 に増やす。":
      'Increase the pass count of node "appl" to 1.',
    "文字 'e' の子ノードが無いので新しく作る。":
      "There is no child node for character 'e', so create a new one.",
    "ノード \"apple\" の通過数を 1 に増やす。":
      'Increase the pass count of node "apple" to 1.',
    "\"apple\" の終端を記録する（end=1）。":
      'Record the end of "apple" (end=1).',
    "単語 \"app\" の挿入を始める。root からたどる。":
      'Start inserting the word "app". Traverse from root.',
    "文字 'a' の子ノードは既にあるので、そのまま進む。":
      "A child node for character 'a' already exists, so proceed as is.",
    "ノード \"a\" の通過数を 2 に増やす。":
      'Increase the pass count of node "a" to 2.',
    "文字 'p' の子ノードは既にあるので、そのまま進む。":
      "A child node for character 'p' already exists, so proceed as is.",
    "ノード \"ap\" の通過数を 2 に増やす。":
      'Increase the pass count of node "ap" to 2.',
    "ノード \"app\" の通過数を 2 に増やす。":
      'Increase the pass count of node "app" to 2.',
    "\"app\" の終端を記録する（end=1）。":
      'Record the end of "app" (end=1).',
    "単語 \"ape\" の挿入を始める。root からたどる。":
      'Start inserting the word "ape". Traverse from root.',
    "ノード \"a\" の通過数を 3 に増やす。":
      'Increase the pass count of node "a" to 3.',
    "ノード \"ap\" の通過数を 3 に増やす。":
      'Increase the pass count of node "ap" to 3.',
    "ノード \"ape\" の通過数を 1 に増やす。":
      'Increase the pass count of node "ape" to 1.',
    "\"ape\" の終端を記録する（end=1）。":
      'Record the end of "ape" (end=1).',
    "接頭辞 \"ap\" を root からたどる。":
      'Traverse the prefix "ap" from root.',
    "文字 'a' が見つかった。経路 \"a\"（pass=3）へ進む。":
      'Found character \'a\'. Move to path "a" (pass=3).',
    "文字 'p' が見つかった。経路 \"ap\"（pass=3）へ進む。":
      'Found character \'p\'. Move to path "ap" (pass=3).',
    "接頭辞 \"ap\" のノードに到達した。この経路を通った単語数は 3。":
      'Reached the node for prefix "ap". The number of words that passed through this path is 3.',
    "単語 \"cat\" の挿入を始める。root からたどる。":
      'Start inserting the word "cat". Traverse from root.',
    "文字 'c' の子ノードが無いので新しく作る。":
      "There is no child node for character 'c', so create a new one.",
    "ノード \"c\" の通過数を 1 に増やす。":
      'Increase the pass count of node "c" to 1.',
    "ノード \"ca\" の通過数を 1 に増やす。":
      'Increase the pass count of node "ca" to 1.',
    "文字 't' の子ノードが無いので新しく作る。":
      "There is no child node for character 't', so create a new one.",
    "ノード \"cat\" の通過数を 1 に増やす。":
      'Increase the pass count of node "cat" to 1.',
    "\"cat\" の終端を記録する（end=1）。":
      'Record the end of "cat" (end=1).',
    "単語 \"car\" の挿入を始める。root からたどる。":
      'Start inserting the word "car". Traverse from root.',
    "文字 'c' の子ノードは既にあるので、そのまま進む。":
      "A child node for character 'c' already exists, so proceed as is.",
    "ノード \"c\" の通過数を 2 に増やす。":
      'Increase the pass count of node "c" to 2.',
    "ノード \"ca\" の通過数を 2 に増やす。":
      'Increase the pass count of node "ca" to 2.',
    "文字 'r' の子ノードが無いので新しく作る。":
      "There is no child node for character 'r', so create a new one.",
    "ノード \"car\" の通過数を 1 に増やす。":
      'Increase the pass count of node "car" to 1.',
    "\"car\" の終端を記録する（end=1）。":
      'Record the end of "car" (end=1).',
    "単語 \"dog\" の挿入を始める。root からたどる。":
      'Start inserting the word "dog". Traverse from root.',
    "文字 'd' の子ノードが無いので新しく作る。":
      "There is no child node for character 'd', so create a new one.",
    "ノード \"d\" の通過数を 1 に増やす。":
      'Increase the pass count of node "d" to 1.',
    "文字 'o' の子ノードが無いので新しく作る。":
      "There is no child node for character 'o', so create a new one.",
    "ノード \"do\" の通過数を 1 に増やす。":
      'Increase the pass count of node "do" to 1.',
    "文字 'g' の子ノードが無いので新しく作る。":
      "There is no child node for character 'g', so create a new one.",
    "ノード \"dog\" の通過数を 1 に増やす。":
      'Increase the pass count of node "dog" to 1.',
    "\"dog\" の終端を記録する（end=1）。":
      'Record the end of "dog" (end=1).',
    "接頭辞 \"dox\" を root からたどる。":
      'Traverse the prefix "dox" from root.',
    "文字 'd' が見つかった。経路 \"d\"（pass=1）へ進む。":
      'Found character \'d\'. Move to path "d" (pass=1).',
    "文字 'o' が見つかった。経路 \"do\"（pass=1）へ進む。":
      'Found character \'o\'. Move to path "do" (pass=1).',
    "文字 'x' の子ノードが無い。接頭辞 \"dox\" を持つ単語は存在しない。":
      'There is no child node for character \'x\'. No word with prefix "dox" exists.',
    "接頭辞 \"dox\" は見つからなかった。答えは 0。":
      'Prefix "dox" was not found. The answer is 0.',
    "単語 \"to\" の挿入を始める。root からたどる。":
      'Start inserting the word "to". Traverse from root.',
    "ノード \"t\" の通過数を 1 に増やす。":
      'Increase the pass count of node "t" to 1.',
    "ノード \"to\" の通過数を 1 に増やす。":
      'Increase the pass count of node "to" to 1.',
    "\"to\" の終端を記録する（end=1）。":
      'Record the end of "to" (end=1).',
    "単語 \"tea\" の挿入を始める。root からたどる。":
      'Start inserting the word "tea". Traverse from root.',
    "文字 't' の子ノードは既にあるので、そのまま進む。":
      "A child node for character 't' already exists, so proceed as is.",
    "ノード \"t\" の通過数を 2 に増やす。":
      'Increase the pass count of node "t" to 2.',
    "ノード \"te\" の通過数を 1 に増やす。":
      'Increase the pass count of node "te" to 1.',
    "ノード \"tea\" の通過数を 1 に増やす。":
      'Increase the pass count of node "tea" to 1.',
    "\"tea\" の終端を記録する（end=1）。":
      'Record the end of "tea" (end=1).',
    "単語 \"ted\" の挿入を始める。root からたどる。":
      'Start inserting the word "ted". Traverse from root.',
    "ノード \"t\" の通過数を 3 に増やす。":
      'Increase the pass count of node "t" to 3.',
    "文字 'e' の子ノードは既にあるので、そのまま進む。":
      "A child node for character 'e' already exists, so proceed as is.",
    "ノード \"te\" の通過数を 2 に増やす。":
      'Increase the pass count of node "te" to 2.',
    "ノード \"ted\" の通過数を 1 に増やす。":
      'Increase the pass count of node "ted" to 1.',
    "\"ted\" の終端を記録する（end=1）。":
      'Record the end of "ted" (end=1).',
    "単語 \"ten\" の挿入を始める。root からたどる。":
      'Start inserting the word "ten". Traverse from root.',
    "ノード \"t\" の通過数を 4 に増やす。":
      'Increase the pass count of node "t" to 4.',
    "ノード \"te\" の通過数を 3 に増やす。":
      'Increase the pass count of node "te" to 3.',
    "文字 'n' の子ノードが無いので新しく作る。":
      "There is no child node for character 'n', so create a new one.",
    "ノード \"ten\" の通過数を 1 に増やす。":
      'Increase the pass count of node "ten" to 1.',
    "\"ten\" の終端を記録する（end=1）。":
      'Record the end of "ten" (end=1).',
    "接頭辞 \"te\" を root からたどる。":
      'Traverse the prefix "te" from root.',
    "文字 't' が見つかった。経路 \"t\"（pass=4）へ進む。":
      'Found character \'t\'. Move to path "t" (pass=4).',
    "文字 'e' が見つかった。経路 \"te\"（pass=3）へ進む。":
      'Found character \'e\'. Move to path "te" (pass=3).',
    "接頭辞 \"te\" のノードに到達した。この経路を通った単語数は 3。":
      'Reached the node for prefix "te". The number of words that passed through this path is 3.',
    "単語 \"a\" の挿入を始める。root からたどる。":
      'Start inserting the word "a". Traverse from root.',
    "\"a\" の終端を記録する（end=1）。":
      'Record the end of "a" (end=1).',
    "単語 \"ab\" の挿入を始める。root からたどる。":
      'Start inserting the word "ab". Traverse from root.',
    "文字 'b' の子ノードが無いので新しく作る。":
      "There is no child node for character 'b', so create a new one.",
    "ノード \"ab\" の通過数を 1 に増やす。":
      'Increase the pass count of node "ab" to 1.',
    "\"ab\" の終端を記録する（end=1）。":
      'Record the end of "ab" (end=1).',
    "単語 \"abc\" の挿入を始める。root からたどる。":
      'Start inserting the word "abc". Traverse from root.',
    "文字 'b' の子ノードは既にあるので、そのまま進む。":
      "A child node for character 'b' already exists, so proceed as is.",
    "ノード \"ab\" の通過数を 2 に増やす。":
      'Increase the pass count of node "ab" to 2.',
    "ノード \"abc\" の通過数を 1 に増やす。":
      'Increase the pass count of node "abc" to 1.',
    "\"abc\" の終端を記録する（end=1）。":
      'Record the end of "abc" (end=1).',
    "接頭辞 \"a\" を root からたどる。":
      'Traverse the prefix "a" from root.',
    "接頭辞 \"a\" のノードに到達した。この経路を通った単語数は 3。":
      'Reached the node for prefix "a". The number of words that passed through this path is 3.',
  },
  details: {},
};

