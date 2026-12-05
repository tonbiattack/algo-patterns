import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function wordBreak(s: string, words: string[]): boolean {
  const wordSet = new Set(words);
  const n = s.length;
  const dp: boolean[] = new Array(n + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && wordSet.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[n];
}`;

const CODE_PYTHON = `def word_break(s: str, words: list[str]) -> bool:
    word_set = set(words)
    n = len(s)
    dp = [False] * (n + 1)
    dp[0] = True
    for i in range(1, n + 1):
        for j in range(i):
            if dp[j] and s[j:i] in word_set:
                dp[i] = True
                break
    return dp[n]`;

const CODE_GO = `func wordBreak(s string, words []string) bool {
  wordSet := map[string]bool{}
  for _, w := range words {
    wordSet[w] = true
  }
  n := len(s)
  dp := make([]bool, n+1)
  dp[0] = true
  for i := 1; i <= n; i++ {
    for j := 0; j < i; j++ {
      if dp[j] && wordSet[s[j:i]] {
        dp[i] = true
        break
      }
    }
  }
  return dp[n]
}`;

function parse(raw: string): { s: string; words: string[] } {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('「文字列 | 辞書」の形で入力してください。例: leetcode | leet,code');
  }
  const s = parseText(parts[0], { name: '文字列', min: 1, max: 16, allowSpace: false });
  if (!/^[a-z]+$/.test(s)) {
    throw new InputError('文字列は英小文字だけで入力してください。');
  }
  const words = parts[1]
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);
  if (words.length === 0) throw new InputError('辞書に単語を 1 つ以上入れてください。');
  if (words.length > 8) throw new InputError('辞書は 8 語までにしてください。');
  for (const w of words) {
    if (!/^[a-z]+$/.test(w)) throw new InputError(`辞書の単語「${w}」は英小文字だけにしてください。`);
    if (w.length > 12) throw new InputError(`辞書の単語「${w}」が長すぎます（12 文字まで）。`);
  }
  return { s, words };
}

export const wordBreak: Lesson = {
  id: 'word-break',
  plate: 96,
  title: '単語分割',
  pattern: 'DP（1 次元）— 区切り位置を試す',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '文字列の前半が分割でき、残りが辞書の単語なら、その位置まで分割できる。区切りを順に試す。',
  tags: ['動的計画法', '文字列', '辞書', '到達可能性'],
  problem:
    '文字列 s と辞書 words が与えられる。s を辞書にある単語の並びに分割できるか判定せよ。辞書の単語は何度使ってもよい。',
  inputSpec: '文字列 | 辞書（カンマ区切り）（例: leetcode | leet,code）',
  outputSpec: '分割できるなら true、できなければ false',
  constraints: ['1 ≤ |s| ≤ 12（図示のため）', '辞書は 1〜8 語', '英小文字のみ', '単語は何度使ってもよい'],
  applicability: [
    '「前半が解ける + 残りが 1 単語」という分割に落ちる',
    '同じ接頭辞の可否を何度も参照する',
    'Yes/No の到達可能性 DP として書ける',
  ],
  counterexamples: [
    '分割の「仕方の数」を数えたいなら bool ではなく個数を足す DP になる',
    '辞書が極端に大きい/単語が長い場合は Trie などの索引が要る',
    '単語を 1 回しか使えない制約があると別問題になる',
  ],
  insight:
    'dp[i] を「先頭 i 文字が分割できるか」とする。ある j < i で dp[j] が真かつ s[j:i] が辞書にあれば dp[i] は真。空文字は分割済みとして dp[0]=true。',
  pitfalls: [
    'dp[0]=true を忘れると先頭の単語が取れない',
    's.slice(j,i) の範囲（j を含み i を含まない）を取り違えない',
    '見つかったら break してよい（true 以上に良くならない）',
  ],
  complexity: { time: 'O(n^2 * L)', space: 'O(n)', note: 'n は文字列長、L は部分文字列比較のコスト（ハッシュで平均 O(1) も可能）。' },
  bruteForce: {
    name: 'すべての分割位置を全探索',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '各境界で切る/切らないを試すと指数通りになる。',
  },
  defaultInput: 'leetcode | leet,code',
  presets: [
    { label: '基本', input: 'leetcode | leet,code' },
    { label: '不可', input: 'catsandog | cats,dog,sand,and,cat' },
    { label: '再利用', input: 'applepenapple | apple,pen' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { s, words } = parse(raw);
    const wordSet = new Set(words);
    const n = s.length;
    const dp: boolean[] = new Array(n + 1).fill(false);
    dp[0] = true;
    const builder = new TraceBuilder();

    const frame = (i: number, caption: string) => ({
      arrays: [
        arr(dp.map((v) => (v ? 'T' : 'F')), {
          label: 'dp（先頭 i 文字が分割できるか）',
          pointers: i >= 0 ? [ptr(i, 'i')] : [],
          marks: dp
            .map((_, k) => ({ index: k, tone: (k < i ? 'done' : k === i ? 'active' : 'muted') as 'done' | 'active' | 'muted' }))
            .filter((m) => (i >= 0 ? m.index <= i : m.index === 0)),
          subLabels: Array.from({ length: n + 1 }, (_, k) => (k === 0 ? '∅' : s[k - 1])),
          indexBase: 0 as const,
        }),
        arr(words, { label: '辞書', size: 'sm' as const }),
      ],
      caption,
    });

    builder.push(4, 'dp を false で初期化する', frame(-1, '初期化'), { vars: vars(['n', n]) });
    builder.push(5, '空文字は分割済みなので dp[0] = true', frame(0, '基底'), {
      vars: vars(['dp[0]', 'true', 'done']),
    });

    for (let i = 1; i <= n; i++) {
      builder.push(6, `先頭 ${i} 文字（"${s.slice(0, i)}"）を判定する`, frame(i, `i=${i}`), {
        vars: vars(['i', i]),
      });
      for (let j = 0; j < i; j++) {
        const piece = s.slice(j, i);
        const ok = dp[j] && wordSet.has(piece);
        builder.push(8, `j=${j}: dp[${j}]=${dp[j]} かつ "${piece}" が辞書に${wordSet.has(piece) ? 'ある' : 'ない'}`, frame(i, `区切り j=${j}`), {
          vars: vars(['j', j], ['piece', piece, 'compare'], ['dp[j]', dp[j] ? 'T' : 'F']),
        });
        if (ok) {
          dp[i] = true;
          builder.push(9, `"${piece}" が使えるので dp[${i}] = true`, frame(i, '分割できた'), {
            vars: vars(['dp[i]', 'true', 'done']),
          });
          builder.push(10, '見つかったのでこの i は確定して break', frame(i, 'break'), {
            vars: vars(['i', i]),
          });
          break;
        }
      }
      if (!dp[i]) {
        builder.push(6, `どの区切りでも作れなかったので dp[${i}] = false`, frame(i, '分割不可'), {
          vars: vars(['dp[i]', 'false', 'warn']),
        });
      }
    }

    const ans = dp[n];
    builder.push(14, `答えは dp[${n}] = ${ans}`, frame(n, '完了'), {
      vars: vars(['答え', String(ans), ans ? 'done' : 'warn']),
    });
    return builder.done(String(ans));
  },
  cases: [
    { label: '基本', input: 'leetcode | leet,code', expect: 'true' },
    { label: '不可', input: 'catsandog | cats,dog,sand,and,cat', expect: 'false' },
    { label: '再利用', input: 'applepenapple | apple,pen', expect: 'true' },
    { label: '1 文字', input: 'a | a', expect: 'true' },
  ],
  related: ['climb-stairs', 'coin-change'],
};

