export type TourStep = {
  id: string
  /** この手順で開くルート（現在と違うときだけ移動する） */
  route?: string
  /** 強調する要素。見つからないときは中央に出す */
  target: string
  title: string
  body: string
  /** 強調枠を出さず、画面中央に説明を出す */
  centered?: boolean
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    target: '.hero',
    title: 'ようこそ。図で分かるアルゴリズム図鑑',
    body: '問題を前にして「何で解くか」を決めるための図鑑です。まず画面の上から順に、問題 → 状態 → 移り変わり → コードを読む流れになっています。',
  },
  {
    id: 'lessons',
    route: '/lessons',
    target: '.filters',
    title: '解き方から逆引きできる',
    body: 'カテゴリ・言語・難しさで絞り込めます。問題名ではなく「使う道具」から探すのが、この図鑑の使い方です。',
  },
  {
    id: 'player',
    route: '/lessons/two-sum',
    target: '.player',
    title: '1 ステップずつ動かす',
    body: '再生・1 ステップ・行番号から、状態の移り変わりを追えます。いま何が変わったかは note に書いてあります。',
  },
  {
    id: 'code',
    route: '/lessons/two-sum',
    target: '.code',
    title: 'コードと行がつながる',
    body: '行を選ぶと該当ステップへ飛び、ステップを選ぶと該当行が光ります。読むだけでなく、確かめながら読めます。',
  },
  {
    id: 'quiz',
    route: '/quiz',
    target: '.quiz-hub__list',
    title: '解いたあとは、思い出せたか確かめる',
    body: '解法選択・穴埋め・計算量・反例・バグ修正・デイリーの 6 種類があります。ログインは不要で、進捗はこのブラウザにだけ残ります。',
  },
  {
    id: 'map',
    route: '/map',
    target: '.map-legend',
    title: '覚えた解き方は、つながっている',
    body: 'ロードマップの「つながり」で、どの解き方がどの問題に効くかを関係として見られます。最後は自分の手で 1 問解いてみてください。',
  },
]

export const TOUR_STORAGE_KEY = 'algo-atlas:tour'

export type TourStatus = 'idle' | 'active' | 'done' | 'skipped'

export function readTour(raw: string | null): TourStatus {
  if (raw === 'done' || raw === 'skipped' || raw === 'active') return raw
  if (raw?.startsWith('active:')) return 'active'
  return 'idle'
}

export function tourPosition(raw: string | null): number {
  if (!raw || !raw.startsWith('active:')) return 0
  const value = Number(raw.slice('active:'.length))
  if (!Number.isInteger(value) || value < 0) return 0
  return Math.min(value, TOUR_STEPS.length - 1)
}

export function clampStep(index: number): number {
  return Math.max(0, Math.min(index, TOUR_STEPS.length - 1))
}



