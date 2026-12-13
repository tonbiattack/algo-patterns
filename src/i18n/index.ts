/**
 * 日本語 / 英語の切り替え（#48）。
 *
 * - 言語は `algo-atlas:locale` に保存し、`?lang=en` でも指定できる。
 * - 教材 ID・コード・トレース・学習履歴は言語で変えない。
 * - 未翻訳の文言は日本語のまま表示し、画面にはその旨を出す（黙って混ぜない）。
 */

export type Locale = 'ja' | 'en'

export const LOCALE_KEY = 'algo-atlas:locale'
export const LOCALE_EVENT = 'algo-locale:change'
export const LOCALES: Locale[] = ['ja', 'en']

const ja = {
  'nav.lessons': '図鑑',
  'nav.neetcode': 'NeetCode',
  'nav.quiz': 'クイズ',
  'nav.roadmap': 'ロードマップ',
  'nav.home': 'アルゴリズム図鑑 ホーム',
  'nav.pages': '主要なページ',
  'nav.loading': '図版を開いています…',
  'footer.github': 'GitHub',
  'footer.portal': '他のアプリを見る',
  'footer.portalLabel': '他のアプリを見る（新しいタブで開きます）',
  'footer.lessons': '図鑑',
  'footer.roadmap': 'ロードマップ',
  'footer.complexity': '計算量',
  'footer.diagnose': '診断',
  'footer.map': 'つながり',
  'footer.compare': '比較',
  'footer.speed': '実測',
  'footer.plan': '目安',
  'footer.course': 'コース',
  'footer.edge': '境界値',
  'footer.cases': '事例',
  'footer.verification': '検証',
  'footer.export': '書き出し',
  'nav.help': 'キーボード操作の一覧を開く',
  'nav.theme': 'テーマに切り替える',
  'nav.themeDark': 'ダークテーマに切り替える',
  'nav.themeLight': 'ライトテーマに切り替える',
  'nav.language': '言語を切り替える',
  'nav.skip': '本文へスキップ',
  'footer.tagline': 'アルゴリズム図鑑 — 動く図で、解き方の引き出しを増やす。',
  'footer.note': '問題文・図・コードはすべてこの教材のために書き下ろしたものです。外部の問題文や画像は転載していません。',
  'footer.license': 'MIT License ・ 学習の進捗はこのブラウザにだけ保存されます。',
  'footer.links': 'フッターのリンク',
  'home.eyebrow': '動く図で学ぶアルゴリズム',
  'home.title': '解き方を、目で見る。',
  'home.lede': '198 枚の図版を、1 ステップずつ再生できます。コードとデータの変化を同時に見ながら、パターンの引き出しを増やします。',
  'home.start': '図鑑をひらく',
  'home.roadmap': '学習の順路',
  'home.tour': '3 分ツアー',
  'home.search': '問題から探す',
  'home.tools': '解く前に使う道具',
  'home.toolsLead': '問題を前にして「何で解くか」を決めるための 10 つのページがあります。',
  'home.notice': 'このページの一部は日本語のままです。',
  'lessons.title': '図版の一覧',
  'lessons.lead': 'パターン・カテゴリ・難易度で絞り込めます。すべてブラウザ内で動きます。',
  'lessons.search': '教材名・パターン・タグで探す',
  'lessons.searchLabel': '教材を検索',
  'lessons.count': '件',
  'lessons.empty': '条件に合う図版がありません。',
  'lesson.steps': 'ステップ',
  'lesson.play': '再生',
  'lesson.pause': '一時停止',
  'lesson.next': '次のステップ',
  'lesson.prev': '前のステップ',
  'lesson.summary': 'この図版の要点',
  'lesson.code': 'コード',
  'lesson.trace': 'トレース',
  'lesson.related': '関連する図版',
  'lesson.difficulty': '難易度',
  'lesson.category': 'カテゴリ',
  'lesson.pattern': 'パターン',
  'lesson.notTranslated': '解説の一部は日本語のままです（翻訳予定）。',
  'quiz.title': 'どの型を持ち出すか',
  'quiz.lead': '図鑑の内容から出題します。ログインは不要で、結果はこの端末にだけ残ります。',
  'quiz.notice': 'クイズの一部は日本語のままです。',
  'quiz.result': '結果',
  'quiz.scoreSuffix': '問正解',
  'quiz.perfect': '全問正解。次は、それぞれの型が「どんな制約で破れるか」を図版で確かめると、判断が安定する。',
  'quiz.imperfect': '間違えた問題は、正解の理由だけでなく「なぜ他の型ではだめか」まで説明できると、初見の問題でも選べるようになる。',
  'quiz.answerPrefix': '正解は「',
  'quiz.answerSuffix': '」',
  'quiz.retry': 'もう一度解く',
  'quiz.seeAtlas': '図鑑で確認する',
  'quiz.linkRandom': '条件から選ぶランダム出題',
  'quiz.linkGenerated': '条件を自動生成するクイズ',
  'quiz.linkComplexity': 'コードから計算量を読む',
  'quiz.linkSteps': 'ステップを予測する',
  'quiz.linkFill': 'コードの要所を埋める',
  'quiz.linkCounter': '前提が崩れる入力を探す',
  'quiz.linkBugs': 'バグを直す',
  'quiz.backAtlas': '図鑑の一覧へ',
  'quiz.clues': '手がかり:',
  'quiz.correct': '正解',
  'quiz.wrong': '不正解',
  'quiz.answerIs': '— 正解は',
  'quiz.alternative': '別解の条件:',
  'quiz.figure': '図版:',
  'quiz.next': '次の問題',
  'quiz.seeResult': '結果を見る',
  'quiz.skip': 'この問題を飛ばす',
  'complexity.eyebrow': '練習 · 計算量',
  'complexity.title': 'コードから計算量を読む',
  'complexity.result': '結果',
  'complexity.questionCount': '問',
  'complexity.perfect': '全問正解。次は、同じコードで「入力が 10 倍になったら操作回数は何倍か」を口に出して確かめると、O 記法が体に入る。',
  'complexity.imperfect': '間違えた問題は、ループの回数とデータ構造の操作コストを数えてみる。最悪・平均・償却のどれを問われているかも確認する。',
  'complexity.answerIs': '— 最適解は',
  'complexity.retrySame': 'もう一度（同じ順）',
  'complexity.retryShuffle': 'シャッフルしてもう一度',
  'complexity.seeCurve': '計算量の曲線を見る',
  'complexity.none': '問題がありません',
  'complexity.goComplexity': '計算量ページへ',
  'complexity.opsPrefix': '操作回数の例: n =',
  'complexity.opsConnector': 'のとき',
  'complexity.opsUnit': '回',
  'complexity.figure': '図版:',
  'complexity.curvesLink': '計算量の曲線で増え方を比べる',
  'complexity.compareLink': '比較ページを開く',
  'complexity.keyHint': '1〜4 キーで選べます',
  'complexity.backQuiz': 'クイズへ戻る',
  'complexity.premise': '前提:',
  'complexity.questionSuffix': 'は？',
  'complexity.kind.time': '時間計算量',
  'complexity.kind.space': '空間計算量',
  'complexity.case.worst': '最悪',
  'complexity.case.average': '平均',
  'complexity.case.amortized': '償却',
  'complexity.case.best': '最良',
  'notfound.title': 'ページが見つかりません',
  'notfound.body': 'URL が変わったか、削除された可能性があります。図鑑の一覧から探してください。',
  'notfound.back': '図鑑へ戻る',
  'steps.eyebrow': '練習 · ステップ予測',
  'steps.title': '次の一手を読む',
  'steps.perfect': '全問正解です。トレースの流れを完全に追えています。',
  'steps.imperfect': '誤答は、答え合わせで示したステップを教材でもう一度たどると定着します。',
  'steps.sameSeed': '同じ seed でもう一度',
  'steps.anotherSeed': '別の問題',
  'steps.context': 'いまは',
  'steps.lineSuffix': '行目:',
  'steps.revealPrefix': '次のステップは',
  'steps.revealSuffix': '行目です。',
  'steps.openLesson': 'このステップから教材で見る',
} as const


const en: Record<keyof typeof ja, string> = {
  'complexity.eyebrow': 'Practice · Complexity',
  'complexity.title': 'Read complexity from code',
  'complexity.result': 'Results',
  'complexity.questionCount': 'questions',
  'complexity.perfect': 'Perfect score. Next, say aloud how the operation count grows when the input is 10× larger — that is how O notation sticks.',
  'complexity.imperfect': 'For each miss, count loop iterations and the cost of each data-structure operation. Check whether the question asked for worst, average or amortized.',
  'complexity.answerIs': '— the best answer is',
  'complexity.retrySame': 'Again (same order)',
  'complexity.retryShuffle': 'Shuffle and retry',
  'complexity.seeCurve': 'See the complexity curves',
  'complexity.none': 'No questions',
  'complexity.goComplexity': 'Go to the complexity page',
  'complexity.opsPrefix': 'Example op count: n =',
  'complexity.opsConnector': 'gives',
  'complexity.opsUnit': 'operations',
  'complexity.figure': 'Figure:',
  'complexity.curvesLink': 'Compare growth on the complexity curves',
  'complexity.compareLink': 'Open the comparison page',
  'complexity.keyHint': 'Press 1–4 to choose',
  'complexity.backQuiz': 'Back to quizzes',
  'complexity.premise': 'Premise:',
  'complexity.questionSuffix': '?',
  'complexity.kind.time': 'Time complexity',
  'complexity.kind.space': 'Space complexity',
  'complexity.case.worst': 'worst case',
  'complexity.case.average': 'average case',
  'complexity.case.amortized': 'amortized',
  'complexity.case.best': 'best case',

  'quiz.result': 'Results',
  'quiz.scoreSuffix': 'correct',
  'quiz.perfect': 'Perfect score. Next, check in the atlas which constraint breaks each pattern, and your judgment will stabilize.',
  'quiz.imperfect': 'For each miss, explain not only why the right pattern works but why the others fail; that is how you choose on unseen problems.',
  'quiz.answerPrefix': 'The answer is "',
  'quiz.answerSuffix': '"',
  'quiz.retry': 'Try again',
  'quiz.seeAtlas': 'Review in the atlas',
  'quiz.linkRandom': 'Random questions from constraints',
  'quiz.linkGenerated': 'Generated quiz from a seed',
  'quiz.linkComplexity': 'Read complexity from code',
  'quiz.linkSteps': 'Predict the next step',
  'quiz.linkFill': 'Fill in the key line',
  'quiz.linkCounter': 'Find the broken-assumption input',
  'quiz.linkBugs': 'Fix the bug',
  'quiz.backAtlas': 'Back to the atlas',
  'quiz.clues': 'Clues:',
  'quiz.correct': 'Correct',
  'quiz.wrong': 'Not quite',
  'quiz.answerIs': '— the answer is',
  'quiz.alternative': 'Alternative:',
  'quiz.figure': 'Figure:',
  'quiz.next': 'Next question',
  'quiz.seeResult': 'See results',
  'quiz.skip': 'Skip this question',

  'nav.lessons': 'Atlas',
  'nav.neetcode': 'NeetCode',
  'nav.quiz': 'Quizzes',
  'nav.roadmap': 'Roadmap',
  'nav.help': 'Open keyboard shortcuts',
  'nav.home': 'Algo Atlas home',
  'nav.pages': 'Main pages',
  'nav.loading': 'Loading the atlas…',
  'footer.github': 'GitHub',
  'footer.portal': 'See other apps',
  'footer.portalLabel': 'See other apps (opens in a new tab)',
  'footer.lessons': 'Atlas',
  'footer.roadmap': 'Roadmap',
  'footer.complexity': 'Complexity',
  'footer.diagnose': 'Diagnose',
  'footer.map': 'Connections',
  'footer.compare': 'Compare',
  'footer.speed': 'Benchmark',
  'footer.plan': 'Study plan',
  'footer.course': 'Courses',
  'footer.edge': 'Edge cases',
  'footer.cases': 'Case studies',
  'footer.verification': 'Verification',
  'footer.export': 'Export',

  'nav.theme': 'Switch theme',
  'nav.themeDark': 'Switch to dark theme',
  'nav.themeLight': 'Switch to light theme',
  'nav.language': 'Switch language',
  'nav.skip': 'Skip to content',
  'footer.tagline': 'Algo Atlas — grow your toolbox of solutions with animated figures.',
  'footer.note': 'All problem statements, figures and code are written for this site. No external problems or images are reposted.',
  'footer.license': 'MIT License · Your progress stays in this browser only.',
  'footer.links': 'Footer links',
  'home.eyebrow': 'Learn algorithms with animated figures',
  'home.title': 'See the solution.',
  'home.lede': '198 illustrated lessons, playable step by step. Watch the code and the data change together, and grow your pattern toolbox.',
  'home.start': 'Open the atlas',
  'home.roadmap': 'Learning path',
  'home.tour': '3-minute tour',
  'home.search': 'Search by problem',
  'home.tools': 'Tools to choose before solving',
  'home.toolsLead': 'Ten pages to decide how to approach a problem.',
  'home.notice': 'Part of this page is still in Japanese.',
  'lessons.title': 'All lessons',
  'lessons.lead': 'Filter by pattern, category or difficulty. Everything runs in your browser.',
  'lessons.search': 'Search by title, pattern or tag',
  'lessons.searchLabel': 'Search lessons',
  'lessons.count': 'lessons',
  'lessons.empty': 'No lessons match these filters.',
  'lesson.steps': 'steps',
  'lesson.play': 'Play',
  'lesson.pause': 'Pause',
  'lesson.next': 'Next step',
  'lesson.prev': 'Previous step',
  'lesson.summary': 'Key points',
  'lesson.code': 'Code',
  'lesson.trace': 'Trace',
  'lesson.related': 'Related lessons',
  'lesson.difficulty': 'Difficulty',
  'lesson.category': 'Category',
  'lesson.pattern': 'Pattern',
  'lesson.notTranslated': 'Part of the explanation is still in Japanese (translation planned).',
  'quiz.title': 'Which pattern applies?',
  'quiz.lead': 'Questions are generated from the atlas. No login; results stay on this device.',
  'quiz.notice': 'Part of the quizzes is still in Japanese.',
  'notfound.title': 'Page not found',
  'notfound.body': 'The URL may have changed or the page was removed. Try the atlas index.',
  'notfound.back': 'Back to the atlas',
  'steps.eyebrow': 'Practice · Step prediction',
  'steps.title': 'Read the next move',
  'steps.perfect': 'Perfect score. You followed the trace completely.',
  'steps.imperfect': 'For each miss, walk the revealed step again in the lesson and it will stick.',
  'steps.sameSeed': 'Same seed again',
  'steps.anotherSeed': 'Another set',
  'steps.context': 'Now at',
  'steps.lineSuffix': 'line:',
  'steps.revealPrefix': 'The next step is line',
  'steps.revealSuffix': '.',
  'steps.openLesson': 'Open this step in the lesson',
}

export type TranslationKey = keyof typeof ja


export const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = { ja, en }

/** 翻訳キーが両言語に揃っているか（CI で検証する）。 */
export function missingKeys(): string[] {
  const jaKeys = Object.keys(ja).sort()
  const enKeys = Object.keys(en).sort()
  const missing = jaKeys.filter((key) => !(key in en))
  const extra = enKeys.filter((key) => !(key in ja))
  return [...missing.map((key) => `en:${key}`), ...extra.map((key) => `ja:${key}`)]
}

export function t(locale: Locale, key: TranslationKey): string {
  return DICTIONARIES[locale][key] ?? ja[key]
}

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'ja' || value === 'en'
}

export function readLocale(): Locale {
  if (typeof window === 'undefined') return 'ja'
  const fromQuery = new URLSearchParams(window.location.search).get('lang')
  if (isLocale(fromQuery)) return fromQuery
  try {
    const saved = window.localStorage.getItem(LOCALE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    /* 保存できなくても既定値で動く */
  }
  return 'ja'
}

export function writeLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_KEY, locale)
  } catch {
    /* 保存できなくても表示は変える */
  }
  const params = new URLSearchParams(window.location.search)
  params.set('lang', locale)
  const query = params.toString()
  window.history.replaceState(
    window.history.state,
    '',
    `${window.location.pathname}?${query}${window.location.hash}`,
  )
  document.documentElement.lang = locale
  window.dispatchEvent(new Event(LOCALE_EVENT))
}

