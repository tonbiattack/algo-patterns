import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the LRU Cache lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "LRU Cache",
  "summary": "Use an ordered Map to keep \"oldest -> newest\"; on get/put move the touched key to the newest position, and evict the oldest when full.",
  "pattern": "Map ordering",
  "problem": "Design an LRU (Least Recently Used) cache with capacity capacity.\n\n- get(key): if the key exists, return its value and mark that key as \"recently used\". If not, return -1.\n- put(key, value): if the key exists, update its value and make it the newest. If not, add it. If capacity is exceeded, evict the key that has been unused for the longest time.\n\nget/put must run in average O(1).",
  "inputSpec": "Format: \"capacity | operation list\". Operations are comma-separated as \"put k v\" / \"get k\". Example: 2 | put 1 1, put 2 2, get 1, put 3 3, get 2 (track the return values of get).",
  "outputSpec": "Return the return values of get operations in order, separated by spaces (empty string if there is no get).",
  "constraints": [
    "Capacity is 1-6",
    "Number of operations is 1-12",
    "key/value are integers"
  ],
  "applicability": [
    "A cache that keeps recently used items and automatically evicts old ones.",
    "You want to manage access and updates in O(1) while also maintaining usage order."
  ],
  "counterexamples": [
    "If FIFO is enough, a simple queue suffices (order does not change on access).",
    "If capacity is unlimited, order management is unnecessary."
  ],
  "insight": "O(1) get/put requires a hash map, but a map alone cannot identify the \"oldest\" in O(1). An ordered Map (JS Map / Python 3.7+ dict) preserves insertion order, so on access you can move a key to the end with delete->set, making the front the oldest. This realizes an LRU with just a map.",
  "pitfalls": [
    "Forgetting to update the order on get and only returning the value (an access is also a \"use\").",
    "Mistakenly thinking size increases on put for an existing key and evicting by mistake.",
    "Handling the capacity-0 case (this lesson restricts capacity to >= 1)."
  ],
  "tags": [
    "design",
    "hash-map",
    "linked-list"
  ],
  "presets": [
    "Basic",
    "With updates"
  ],
  "cases": [
    "Basic",
    "Update",
    "Capacity 1"
  ],
  "complexityNote": "Hash map lookup, insertion, and deletion are average O(1).",
  "bruteForceName": "Manage usage order with an array",
  "bruteForce": "Linearly searching the array on every access to move/delete makes each operation O(N). Map + ordering makes it O(1).",
  "steps": {
    "容量 2 の LRU キャッシュ。Map の挿入順を「古い→新しい」として使う。": "An LRU cache with capacity 2. Use the Map's insertion order as \"oldest -> newest\".",
    "put(1, 1): 空きあり。そのまま追加（最新位置）。": "put(1, 1): there is room. Add it as is (newest position).",
    "put(2, 2): 空きあり。そのまま追加（最新位置）。": "put(2, 2): there is room. Add it as is (newest position).",
    "get(1): ヒット。値 1 を返し、キー 1 を最新位置へ移動。": "get(1): hit. Return value 1 and move key 1 to the newest position.",
    "put(3, 3): 容量超過。最も古いキー 2 を追い出してから追加。": "put(3, 3): capacity exceeded. Evict the oldest key 2, then add.",
    "get(2): ミス。-1 を返す。": "get(2): miss. Return -1.",
    "put(4, 4): 容量超過。最も古いキー 1 を追い出してから追加。": "put(4, 4): capacity exceeded. Evict the oldest key 1, then add.",
    "get(1): ミス。-1 を返す。": "get(1): miss. Return -1.",
    "get(3): ヒット。値 3 を返し、キー 3 を最新位置へ移動。": "get(3): hit. Return value 3 and move key 3 to the newest position.",
    "get(4): ヒット。値 4 を返し、キー 4 を最新位置へ移動。": "get(4): hit. Return value 4 and move key 4 to the newest position.",
    "全操作完了。get の返り値: 1 -1 -1 3 4。": "All operations complete. get return values: 1 -1 -1 3 4.",
    "put(1, 10): 既存キーなので値を更新し、最新位置へ移動。": "put(1, 10): existing key, so update its value and move it to the newest position.",
    "get(1): ヒット。値 10 を返し、キー 1 を最新位置へ移動。": "get(1): hit. Return value 10 and move key 1 to the newest position.",
    "get(2): ヒット。値 2 を返し、キー 2 を最新位置へ移動。": "get(2): hit. Return value 2 and move key 2 to the newest position.",
    "全操作完了。get の返り値: 10 2。": "All operations complete. get return values: 10 2.",
    "容量 1 の LRU キャッシュ。Map の挿入順を「古い→新しい」として使う。": "An LRU cache with capacity 1. Use the Map's insertion order as \"oldest -> newest\".",
    "put(2, 2): 容量超過。最も古いキー 1 を追い出してから追加。": "put(2, 2): capacity exceeded. Evict the oldest key 1, then add.",
    "全操作完了。get の返り値: -1 2。": "All operations complete. get return values: -1 2."
  },
  "details": {}
}
