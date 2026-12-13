export type NextStep = {
  id: string
  /** 表示名（作品名は英語のまま） */
  name: string
  url: string
  /** 何を学べるか（1 文） */
  summary: { ja: string; en: string }
}

/**
 * Algo Atlas を読んだ人が次に進みやすい、同じ運営者の教材。
 * 全作品の一覧ではなく、学習内容が近い 2 件だけをトップ下部に出す。
 */
export const NEXT_STEPS: NextStep[] = [
  {
    id: 'java-by-tests',
    name: 'Java by Tests',
    url: 'https://tonbiattack.github.io/java-by-tests/',
    summary: {
      ja: 'Java の仕様や標準 API の挙動を、短いコードとテストで確かめる。',
      en: 'Check Java specifications and standard API behavior with short code and tests.',
    },
  },
  {
    id: 'security-visualizer',
    name: 'Security Visualizer',
    url: 'https://tonbiattack.github.io/security-visualizer/',
    summary: {
      ja: 'Web セキュリティの仕組みを、図解と操作で学ぶ。',
      en: 'Learn how web security works through diagrams and hands-on interaction.',
    },
  },
]
