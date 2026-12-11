import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Copy List With Random Pointer lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Copy List With Random Pointer",
  "summary": "Build a map from original node to copy, then in a second pass wire next/random through the map to produce a deep copy.",
  "pattern": "Clone with a mapping table",
  "problem": "Deep-copy a linked list where each node has val, next, and random.\n\nrandom points to any node in the list or to null. After copying, the nodes must have the same values and the same links, but must not reference any original node.",
  "inputSpec": "Format: \"value list | random indices\". random is the index each position's random points to (null is -1). Example: 7,13,11,10,1 | -1,0,4,2,0",
  "outputSpec": "Return the copy as \"[val,r:idx] ...\" (for structure checking; the copy has the same structure as the original).",
  "constraints": [
    "Number of nodes is 0–8",
    "random is -1 or a valid index",
    "Values are integers"
  ],
  "applicability": [
    "You want to deep-copy a structure with multiple pointers (not just next).",
    "You want to rewrite references while keeping the correspondence between original nodes and copies."
  ],
  "counterexamples": [
    "A simple linked list with no random can be copied in order in a single pass.",
    "If sharing nodes is fine (a shallow copy is enough), the mapping table is unnecessary."
  ],
  "insight": "random may point to a node that has not been copied yet. So in pass 1 we create only the copy of every node and register map[original] = copy, and in pass 2 we resolve next/random by looking up the map. The map becomes a translation dictionary between \"original references\" and \"new references\".",
  "pitfalls": [
    "If you try to wire random in one pass, the copy of the target may not exist yet.",
    "Use the node itself (the reference) as the map key, not the value (values may be duplicated).",
    "Forgetting to handle null leads to looking up a missing key."
  ],
  "tags": [
    "linked-list",
    "hash-map"
  ],
  "presets": [
    "Basic",
    "Self-reference",
    "All null"
  ],
  "cases": [
    "Basic",
    "Self-reference",
    "All null"
  ],
  "complexityNote": "N is the number of nodes. The mapping table holds N entries.",
  "bruteForceName": "Search for index each time",
  "bruteForce": "For each random, scan the original list to find its index, then point to the same index on the copy side. With a mapping table this can be resolved in O(1).",
  "steps": {
    "各ノードのコピーを作り、元ノード -> コピー の対応表 (map) に登録する。random はまだ張らない。": "Create a copy of each node and register it in the mapping table (map) as original node -> copy. Do not wire random yet.",
    "i=0: 値 7 のコピーを作成し map[old0] = new0 に登録。": "i=0: create a copy with value 7 and register map[old0] = new0.",
    "i=1: 値 13 のコピーを作成し map[old1] = new1 に登録。": "i=1: create a copy with value 13 and register map[old1] = new1.",
    "i=2: 値 11 のコピーを作成し map[old2] = new2 に登録。": "i=2: create a copy with value 11 and register map[old2] = new2.",
    "i=3: 値 10 のコピーを作成し map[old3] = new3 に登録。": "i=3: create a copy with value 10 and register map[old3] = new3.",
    "i=4: 値 1 のコピーを作成し map[old4] = new4 に登録。": "i=4: create a copy with value 1 and register map[old4] = new4.",
    "1 パス目完了。2 パス目で map を使い、next/random をコピーへ張り替える。": "Pass 1 complete. In pass 2, use the map to rewire next/random to the copies.",
    "i=0: copy.random = map[old.random] = null。": "i=0: copy.random = map[old.random] = null.",
    "i=1: copy.random = map[old.random] = new0。": "i=1: copy.random = map[old.random] = new0.",
    "i=2: copy.random = map[old.random] = new4。": "i=2: copy.random = map[old.random] = new4.",
    "i=3: copy.random = map[old.random] = new2。": "i=3: copy.random = map[old.random] = new2.",
    "i=4: copy.random = map[old.random] = new0。": "i=4: copy.random = map[old.random] = new0.",
    "コピー完成。構造は同じでノードは別物: [7,r:null] [13,r:0] [11,r:4] [10,r:2] [1,r:0]。": "Copy complete. Same structure but different nodes: [7,r:null] [13,r:0] [11,r:4] [10,r:2] [1,r:0].",
    "i=0: 値 1 のコピーを作成し map[old0] = new0 に登録。": "i=0: create a copy with value 1 and register map[old0] = new0.",
    "i=1: 値 2 のコピーを作成し map[old1] = new1 に登録。": "i=1: create a copy with value 2 and register map[old1] = new1.",
    "i=0: copy.random = map[old.random] = new1。": "i=0: copy.random = map[old.random] = new1.",
    "i=1: copy.random = map[old.random] = new1。": "i=1: copy.random = map[old.random] = new1.",
    "コピー完成。構造は同じでノードは別物: [1,r:1] [2,r:1]。": "Copy complete. Same structure but different nodes: [1,r:1] [2,r:1].",
    "i=0: 値 3 のコピーを作成し map[old0] = new0 に登録。": "i=0: create a copy with value 3 and register map[old0] = new0.",
    "i=1: 値 3 のコピーを作成し map[old1] = new1 に登録。": "i=1: create a copy with value 3 and register map[old1] = new1.",
    "i=2: 値 3 のコピーを作成し map[old2] = new2 に登録。": "i=2: create a copy with value 3 and register map[old2] = new2.",
    "i=1: copy.random = map[old.random] = null。": "i=1: copy.random = map[old.random] = null.",
    "i=2: copy.random = map[old.random] = null。": "i=2: copy.random = map[old.random] = null.",
    "コピー完成。構造は同じでノードは別物: [3,r:null] [3,r:null] [3,r:null]。": "Copy complete. Same structure but different nodes: [3,r:null] [3,r:null] [3,r:null]."
  },
  "details": {
    "random は null のまま。": "random stays null.",
    "元の random が index 0 を指すので、コピーでも index 0 を指す。": "The original random points to index 0, so the copy also points to index 0.",
    "元の random が index 4 を指すので、コピーでも index 4 を指す。": "The original random points to index 4, so the copy also points to index 4.",
    "元の random が index 2 を指すので、コピーでも index 2 を指す。": "The original random points to index 2, so the copy also points to index 2.",
    "元の random が index 1 を指すので、コピーでも index 1 を指す。": "The original random points to index 1, so the copy also points to index 1."
  }
}
