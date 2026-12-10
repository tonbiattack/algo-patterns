/**
 * 境界値・壊れた入力の図鑑。
 * 「通る例」だけでは見えない、条件が崩れたときの挙動を集める。
 */

export type EdgeCaseKind = 'empty' | 'single' | 'no-answer' | 'duplicate' | 'maximum' | 'broken'

export interface EdgeCase {
  id: string
  lessonId: string
  kind: EdgeCaseKind
  title: string
  /** そのまま入力欄に貼れる形 */
  input: string
  /** なぜこの入力が境界を突くのか */
  why: string
  /** 何を確かめるか */
  expected: string
  /** 読み方と、コードで気をつける点 */
  learn: string
}

export const EDGE_CASE_KIND_LABELS: Record<EdgeCaseKind, string> = {
  empty: '空の入力',
  single: '要素が 1 つ',
  'no-answer': '答えが無い',
  duplicate: '重複',
  maximum: '上限ぎりぎり',
  broken: '前提が壊れている',
}

export const EDGE_CASES: EdgeCase[] = [
  {
    id: 'two-sum-empty',
    lessonId: 'two-sum',
    kind: 'empty',
    title: '空の配列に目標値を渡す',
    input: '[] | 9',
    why: '要素が 0 件でも、入力の形は成立してしまう。ループの初期値や「見つからない」の返し方が試される。',
    expected: '例外で落ちず、空の結果（見つからない）を返す。',
    learn: '先頭要素を無条件に読むコードはここで落ちる。`nums[0]` を読む前に件数を確かめる。',
  },
  {
    id: 'binary-search-single',
    lessonId: 'binary-search-bound',
    kind: 'single',
    title: '探索範囲が 1 要素だけ',
    input: '1 | 1',
    why: 'while (low <= high) の終了条件と、mid の更新が 1 要素で破綻しないかを見る。',
    expected: 'その 1 要素を見つけて終わる（無限ループにならない）。',
    learn: 'low = mid のまま更新すると止まらない。`mid + 1` / `mid - 1` で必ず範囲を狭める。',
  },
  {
    id: 'jump-game-unreachable',
    lessonId: 'jump-game',
    kind: 'no-answer',
    title: '最後まで届かないジャンプ',
    input: '3 2 1 0 4',
    why: '途中に 0 があり、そこから先へ進めない。到達可能かの判定が「楽観的な真」になっていないか。',
    expected: 'false（最後の添字に届かない）。',
    learn: '「今の位置まで来られた最大到達点」を毎回更新する。到達点が現在位置を下回ったら即 false。',
  },
  {
    id: 'three-sum-duplicates',
    lessonId: '3sum',
    kind: 'duplicate',
    title: '同じ値が並ぶ 3Sum',
    input: '0 0 0 0 | 0',
    why: '同じ組を何度も数えてしまう。重複を飛ばす条件が 1 箇所でも抜けると、答えが増える。',
    expected: '[[0,0,0]] の 1 組だけ。',
    learn: 'i を進めるとき、j を進めるときの両方で「直前と同じ値なら飛ばす」。片方だけでは足りない。',
  },
  {
    id: 'word-ladder-maximum',
    lessonId: 'word-ladder',
    kind: 'maximum',
    title: '語彙 5000 語の上限',
    input: 'hit hot dot dog lot log cog | hit | cog | 5000 語',
    why: '1 文字違いの判定を毎回全探索すると、5000² で 2500 万回になる。制約の上限で計算量が効く。',
    expected: '現実的な時間で最短手数を返す（全探索なら TLE 相当）。',
    learn: 'パターン（`h*t` など）で語をまとめてから BFS する。探索の前にグラフを圧縮する。',
  },
  {
    id: 'dijkstra-negative-edge',
    lessonId: 'dijkstra',
    kind: 'broken',
    title: '負の重みを Dijkstra に渡す',
    input: 'A->B:1, A->C:2, C->B:-2',
    why: 'Dijkstra は「確定した頂点は二度と改善しない」前提で動く。負の辺があるとその前提が壊れる。',
    expected: 'A→C→B の -0 が最短だが、Dijkstra は A→B の 1 を確定してしまう。',
    learn: '負の辺があるなら Bellman-Ford か SPFA を使う。前提が違うアルゴリズムを混ぜない。',
  },
  {
    id: 'lru-cache-zero-capacity',
    lessonId: 'lru-cache',
    kind: 'broken',
    title: '容量 0 の LRU キャッシュ',
    input: 'capacity=0, put(1,1), get(1)',
    why: '追い出す対象が無いのに「最も古いもの」を消そうとする。容量の下限は問題文に書かれないことがある。',
    expected: '何も保存せず、get は -1。クラッシュしない。',
    learn: 'コンストラクタで容量 0 を許すか決め、許すなら put を即 return する。',
  },
]

export const EDGE_CASE_BY_ID = new Map(EDGE_CASES.map((item) => [item.id, item]))

