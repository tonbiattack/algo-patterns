import { LESSONS } from '../lessons'

export type CourseGoal = 'beginner' | 'practical' | 'competitive'

export type Checkpoint = {
  question: string
  choices: string[]
  /** choices の添字 */
  answer: number
  explanation: string
}

export type Chapter = {
  id: string
  title: string
  /** この章で身につくこと */
  goal: string
  /** 先に読むとよい章・前提知識 */
  prerequisites: string
  lessonIds: string[]
  checkpoint: Checkpoint
}

export type Course = {
  id: string
  title: string
  audience: string
  summary: string
  chapters: Chapter[]
}

export const COURSE_DONE_STORAGE_KEY = 'algo-atlas:course-done'

/** 章の完了状態は、教材の既読とは別に保存する（既存の学習履歴と共存させる）。 */
export type CourseDone = Record<string, string[]>

export const COURSES: Course[] = [
  {
    id: 'beginner',
    title: 'はじめての 40 枚',
    audience: '初心者',
    summary:
      '配列とハッシュから、木の走査まで。1 章 4〜5 枚ずつ、図を見ながら読み進める。',
    chapters: [
      {
        id: 'b-arrays',
        title: '配列とハッシュで数える',
        goal: '「何回出たか」「あるかないか」を配列と Map で扱えるようになる。',
        prerequisites: '特になし。配列の添字と for 文が読めれば始められる。',
        lessonIds: [
          'two-sum',
          'contains-duplicate',
          'valid-anagram',
          'group-anagrams',
        ],
        checkpoint: {
          question: '要素の出現回数を数えるとき、最初に検討する道具はどれ？',
          choices: ['二分探索', 'Map（ハッシュ）', '累積和', 'Union-Find'],
          answer: 1,
          explanation:
            '1 回走査しながら Map に数えると O(n)。two-sum や valid-anagram も同じ形で解ける。',
        },
      },
      {
        id: 'b-window',
        title: '窓を動かして数える',
        goal: '固定幅・可変幅の窓を、右端と左端を分けて動かせるようになる。',
        prerequisites: '配列とハッシュの章。',
        lessonIds: [
          'max-sum-fixed-window',
          'longest-unique-substring',
          'anagram-window',
          'sliding-window-max',
        ],
        checkpoint: {
          question: '「条件を満たす最長の部分配列」を探す基本形は？',
          choices: [
            '左端を固定して右端だけ動かす',
            '右端を進め、条件が崩れたら左端を進める',
            '両端から中央へ縮める',
            '毎回ソートしてから走査する',
          ],
          answer: 1,
          explanation:
            '右端を 1 つ進めて窓に入れ、条件が崩れたら左端を進めて捨てる。longest-unique-substring が代表例。',
        },
      },
      {
        id: 'b-stack',
        title: 'スタックで「直前」を見る',
        goal: '括弧の対応や「次に大きい要素」を、スタックで後ろ向きに処理できる。',
        prerequisites: '配列の章。',
        lessonIds: ['valid-parentheses', 'min-stack', 'next-greater'],
        checkpoint: {
          question: 'next-greater でスタックに残るのはどんな要素？',
          choices: [
            'まだ大きい値が見つかっていない要素',
            'すでに大きい値が見つかった要素',
            '配列の最大値だけ',
            '常に先頭の要素だけ',
          ],
          answer: 0,
          explanation:
            '右から走査し、自分より小さいものを捨てると、スタックの上ほど「近い候補」になる。',
        },
      },
      {
        id: 'b-binary-search',
        title: '真ん中で半分に捨てる',
        goal: '境界を意識して、left/right の動かし方を説明できるようになる。',
        prerequisites: '配列の章。',
        lessonIds: ['binary-search-bound', 'binary-search-answer', 'search-rotated'],
        checkpoint: {
          question: 'lower_bound が返す位置は？',
          choices: [
            'target と等しい要素の位置',
            'target 以上の最初の位置',
            'target 以下の最後の位置',
            '配列の中央の位置',
          ],
          answer: 1,
          explanation:
            'lower_bound は「target 以上が最初に現れる位置」。等しい値が無ければ挿入位置になる。',
        },
      },
      {
        id: 'b-tree',
        title: '木をたどる',
        goal: '深さ優先と幅優先を、再帰とキューの両方で書けるようになる。',
        prerequisites: '再帰の読み方。',
        lessonIds: [
          'tree-dfs',
          'invert-binary-tree',
          'maximum-depth-of-binary-tree',
          'tree-level-order',
        ],
        checkpoint: {
          question: 'level-order（層ごと）の走査で使う道具は？',
          choices: ['スタック', 'キュー', 'Union-Find', '累積和'],
          answer: 1,
          explanation:
            'キューに入れて左から出すと、同じ深さの頂点が続けて出てくる。キューには深さも一緒に入れる。',
        },
      },
    ],
  },
  {
    id: 'practical',
    title: '実務で使う 25 枚',
    audience: '実務者',
    summary:
      '検索・集計・キャッシュ・依存関係。業務コードで判断に迷う場面から逆算して並べる。',
    chapters: [
      {
        id: 'p-search',
        title: '検索と絞り込み',
        goal: 'ソート済みデータと 2 次元データを、境界を意識して引けるようになる。',
        prerequisites: '二分探索の基本。',
        lessonIds: [
          'binary-search-bound',
          'search-a-2d-matrix',
          'prefix-sum-2d',
        ],
        checkpoint: {
          question: '2 次元の範囲合計を O(1) で出すための前計算は？',
          choices: ['二分探索', '2 次元累積和', 'Union-Find', 'トポロジカルソート'],
          answer: 1,
          explanation:
            '左上からの累積和を作り、4 つの角の足し引きで範囲を出す。prefix-sum-2d を参照。',
        },
      },
      {
        id: 'p-aggregate',
        title: '集計と区間',
        goal: '区間の重なり・挿入・被覆を、ソートと境界で扱えるようになる。',
        prerequisites: '配列の章。',
        lessonIds: [
          'merge-intervals',
          'insert-interval',
          'interval-scheduling',
          'minimum-interval-to-include-each-query',
        ],
        checkpoint: {
          question: '区間のマージで最初にすべきことは？',
          choices: [
            '終点でソートする',
            '始点でソートする',
            '長さでソートする',
            'ランダムに並べ替える',
          ],
          answer: 1,
          explanation:
            '始点でソートすると、次に来る区間が「重なるか、完全に右か」の 2 通りに絞れる。',
        },
      },
      {
        id: 'p-cache',
        title: 'キャッシュと語の索引',
        goal: '古いものを捨てる・接頭辞で引く、という 2 つの索引を説明できる。',
        prerequisites: 'ハッシュと連結リスト。',
        lessonIds: [
          'lru-cache',
          'kth-largest-element-in-a-stream',
          'trie-prefix',
        ],
        checkpoint: {
          question: 'LRU で「最も長く使われていない」を O(1) で見つけるには？',
          choices: [
            '配列を毎回走査する',
            'ハッシュ + 双方向リスト',
            '二分探索木だけ',
            '累積和',
          ],
          answer: 1,
          explanation:
            'Map でノードを引き、双方向リストの先頭を最近使ったもの・末尾を最も古いものにする。',
        },
      },
      {
        id: 'p-deps',
        title: '依存関係と最短経路',
        goal: '「順番を決める」「最短で届く」を、トポロジカルソートと Dijkstra で解ける。',
        prerequisites: 'キューと優先度付きキュー。',
        lessonIds: ['topological-sort', 'dijkstra', 'union-find', 'bellman-ford'],
        checkpoint: {
          question: '負の辺があるとき、Dijkstra の代わりに使うのは？',
          choices: ['BFS', 'Bellman-Ford', 'Union-Find', '二分探索'],
          answer: 1,
          explanation:
            'Dijkstra は「確定した頂点はもう改善しない」前提。負の辺では Bellman-Ford で緩和を繰り返す。',
        },
      },
      {
        id: 'p-structures',
        title: 'データ構造を選ぶ',
        goal: '範囲クエリ・上位 k 件・接頭辞検索を、目的から選べるようになる。',
        prerequisites: '配列・木・ハッシュ。',
        lessonIds: ['fenwick-tree', 'segment-tree', 'min-stack'],
        checkpoint: {
          question: '「配列を更新しながら範囲の最大値」を速く出す道具は？',
          choices: ['累積和', 'セグメント木', 'Union-Find', 'トポロジカルソート'],
          answer: 1,
          explanation:
            '累積和は更新に弱い。セグメント木は更新もクエリも O(log n) で扱える。',
        },
      },
    ],
  },
  {
    id: 'competitive',
    title: '典型 30 枚で戦う',
    audience: '競技プログラミング',
    summary:
      '探索・グラフ・DP・数え上げ。制約から道具を選ぶ練習を、典型問題で積む。',
    chapters: [
      {
        id: 'c-search',
        title: '探索の型',
        goal: '答えで二分する・k 番目を選ぶ、を制約から判断できる。',
        prerequisites: '二分探索の基本。',
        lessonIds: ['binary-search-answer', 'ternary-search', 'quickselect-kth'],
        checkpoint: {
          question: '「最小の最大値」を求める問題でまず疑うのは？',
          choices: [
            '答えについて二分探索',
            'Union-Find',
            '累積和',
            '全探索',
          ],
          answer: 0,
          explanation:
            '「x で可能か」が単調なら、答えを二分できる。binary-search-answer を参照。',
        },
      },
      {
        id: 'c-graph',
        title: 'グラフの道具箱',
        goal: '最短経路・全域木・0-1 BFS を、辺の性質から使い分けられる。',
        prerequisites: 'BFS/DFS と優先度付きキュー。',
        lessonIds: [
          'dijkstra',
          'floyd-warshall',
          'prim',
          'kruskal',
          'zero-one-bfs',
        ],
        checkpoint: {
          question: '辺の重みが 0 か 1 だけのとき、最短経路に使えるのは？',
          choices: ['Dijkstra', '0-1 BFS（両端キュー）', 'Floyd-Warshall', 'Prim'],
          answer: 1,
          explanation:
            '0 の辺は先頭、1 の辺は末尾に入れると、通常の BFS と同じ計算量で最短距離が出る。',
        },
      },
      {
        id: 'c-dp-basic',
        title: 'DP の基本形',
        goal: '「何を状態にするか」を決め、遷移を表で書けるようになる。',
        prerequisites: '再帰と配列。',
        lessonIds: ['knapsack', 'coin-change', 'lcs', 'lis'],
        checkpoint: {
          question: 'ナップサック DP で「1 つの品物を 1 回だけ」を表すループは？',
          choices: [
            '容量を小さい方から回す',
            '容量を大きい方から回す',
            '品物を 2 回ずつ回す',
            '容量を昇順・降順の両方で回す',
          ],
          answer: 1,
          explanation:
            '容量を降順に回すと、同じ品物を 2 回使う更新が起きない（0/1 ナップサック）。',
        },
      },
      {
        id: 'c-dp-advanced',
        title: 'DP の応用',
        goal: '区間・ビット・半分全列挙・桁を状態にする型を読めるようになる。',
        prerequisites: 'DP の基本形。',
        lessonIds: ['interval-dp', 'bitmask-dp-tsp', 'meet-in-the-middle', 'digit-dp'],
        checkpoint: {
          question: 'n ≤ 20 で「全頂点を 1 回ずつ訪ねる最短」に向く状態は？',
          choices: [
            '訪問済み集合のビットマスク',
            '区間の左右',
            '残り容量',
            '桁の上から 3 桁',
          ],
          answer: 0,
          explanation:
            '2^n 通りの集合 × 現在地を状態にすると、TSP を O(2^n n^2) で解ける。',
        },
      },
      {
        id: 'c-count',
        title: '数え上げと制約',
        goal: 'mod の数え上げ・順列の制約・文字列照合を、計算量から選べる。',
        prerequisites: '組み合わせと DP。',
        lessonIds: ['ncr-mod', 'n-queens', 'subsets-ii', 'kmp-search'],
        checkpoint: {
          question: 'nCr を mod で速く出すための前計算は？',
          choices: ['累積和', '階乗と逆元', 'Union-Find', 'セグメント木'],
          answer: 1,
          explanation:
            '階乗とその逆元を前計算すると、1 回の nCr が O(1) になる（ncr-mod を参照）。',
        },
      },
    ],
  },
]

const LESSON_BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]))

/** 参照切れ・重複・選択肢の不整合を返す。空配列なら健全。 */
export function validateCourses(courses: Course[] = COURSES): string[] {
  const problems: string[] = []
  const courseIds = new Set<string>()
  for (const course of courses) {
    if (courseIds.has(course.id)) problems.push(`コース ID が重複: ${course.id}`)
    courseIds.add(course.id)
    if (course.chapters.length < 3) problems.push(`${course.id}: 章が 3 つ未満`)
    const chapterIds = new Set<string>()
    for (const chapter of course.chapters) {
      if (chapterIds.has(chapter.id)) {
        problems.push(`${course.id}: 章 ID が重複 ${chapter.id}`)
      }
      chapterIds.add(chapter.id)
      if (chapter.lessonIds.length === 0) {
        problems.push(`${course.id}/${chapter.id}: 教材が無い`)
      }
      const seen = new Set<string>()
      for (const id of chapter.lessonIds) {
        if (!LESSON_BY_ID.has(id)) {
          problems.push(`${course.id}/${chapter.id}: 教材が見つからない ${id}`)
        }
        if (seen.has(id)) {
          problems.push(`${course.id}/${chapter.id}: 同じ章で教材が重複 ${id}`)
        }
        seen.add(id)
      }
      const { checkpoint } = chapter
      if (
        checkpoint.answer < 0 ||
        checkpoint.answer >= checkpoint.choices.length
      ) {
        problems.push(`${course.id}/${chapter.id}: 正解の添字が範囲外`)
      }
    }
  }
  return problems
}

export type CourseProgress = {
  done: number
  total: number
  percent: number
  nextChapter: Chapter | null
}

export function courseProgress(
  course: Course,
  doneChapterIds: string[],
): CourseProgress {
  const doneSet = new Set(doneChapterIds)
  const done = course.chapters.filter((chapter) => doneSet.has(chapter.id)).length
  const total = course.chapters.length
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    nextChapter:
      course.chapters.find((chapter) => !doneSet.has(chapter.id)) ?? null,
  }
}

/**
 * 次に読む 1 枚。章の完了状態を優先し、未完了の章の中で
 * まだ開いていない教材を返す。すべて読んでいれば null。
 */
export function nextRecommendation(
  course: Course,
  doneChapterIds: string[],
  readLessonIds: string[],
): { chapter: Chapter; lessonId: string | null } | null {
  const doneSet = new Set(doneChapterIds)
  const read = new Set(readLessonIds)
  for (const chapter of course.chapters) {
    if (doneSet.has(chapter.id)) continue
    const lessonId = chapter.lessonIds.find((id) => !read.has(id)) ?? null
    return { chapter, lessonId }
  }
  return null
}

/** 保存値を読み、壊れていれば空にする。 */
export function parseCourseDone(raw: string | null): CourseDone {
  if (!raw) return {}
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return {}
    const result: CourseDone = {}
    for (const [courseId, chapters] of Object.entries(
      value as Record<string, unknown>,
    )) {
      if (Array.isArray(chapters)) {
        result[courseId] = chapters.filter(
          (item): item is string => typeof item === 'string',
        )
      }
    }
    return result
  } catch {
    return {}
  }
}

export function formatCourseDone(value: CourseDone): string {
  return JSON.stringify(value)
}
