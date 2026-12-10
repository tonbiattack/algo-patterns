export type RelatedService = {
  id: string
  name: string
  url: string
  /** 何を学べるか（1 文） */
  summary: string
  /** この図鑑とのつながり（1 文） */
  link: string
}

/**
 * 同じ運営者が公開している学習サイトのうち、学習内容がつながるものだけを載せる。
 * 外部サイトなので、URL は公開済みのものだけを使い、フッターやホームで控えめに紹介する。
 */
export const RELATED_SERVICES: RelatedService[] = [
  {
    id: 'query-rush',
    name: 'query-rush',
    url: 'https://tonbiattack.github.io/query-rush/',
    summary: '絞り込み前後のテーブルを見て、どの WHERE でそうなったかを当てる SQL 認識ゲーム。',
    link: '条件を絞る考え方は、2 ポインタやスライディングウィンドウの「何を残すか」と近い。',
  },
  {
    id: 'sql-detective',
    name: 'sql-detective',
    url: 'https://tonbiattack.github.io/sql-detective/',
    summary: 'ランダム生成されたログ DB から証拠をたどり、犯人を 1 人告発する推理ゲーム。',
    link: '証拠を 1 つずつ絞る進め方は、探索の枝刈りや反例の探し方の練習になる。',
  },
  {
    id: 'security-visualizer',
    name: 'security-visualizer',
    url: 'https://tonbiattack.github.io/security-visualizer/',
    summary: 'Web セキュリティの仕組みを、図解とブラウザ内の模擬操作で学ぶ教材サイト。',
    link: '入力の前提が崩れると何が起きるかを、境界値と壊れた入力の観点で並べて読める。',
  },
]
