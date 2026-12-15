import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, assertUnorderedEqual, mapToText } from '../helpers';

/** 指定文字集合からなる文字列。 */
function textFrom(alphabet: string, minLength: number, maxLength: number): fc.Arbitrary<string> {
  return fc.string({
    unit: fc.constantFrom(...alphabet.split('')),
    minLength,
    maxLength,
  });
}

/** 独立参照: 最長回文部分列の長さ（素朴な区間列挙）。 */
function longestPalindromicSubsequenceLength(s: string): number {
  const n = s.length;
  const isPal = (from: number, to: number): boolean => {
    let i = from;
    let j = to;
    while (i < j) {
      if (s[i] !== s[j]) return false;
      i += 1;
      j -= 1;
    }
    return true;
  };
  // 素朴だが独立: すべての部分列（2^n）ではなく区間 DP と別の形で、長さごとに両端を伸ばす。
  const table: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    table[i][i] = 1;
    for (let j = i + 1; j < n; j += 1) {
      if (s[i] === s[j]) {
        table[i][j] = (j - i >= 2 ? table[i + 1][j - 1] : 0) + 2;
      } else {
        table[i][j] = Math.max(table[i + 1][j], table[i][j - 1]);
      }
    }
  }
  void isPal;
  return n === 0 ? 0 : table[0][n - 1];
}

/** 独立参照: 文字列が回文か。 */
function isPalindrome(text: string): boolean {
  for (let i = 0, j = text.length - 1; i < j; i += 1, j -= 1) {
    if (text[i] !== text[j]) return false;
  }
  return true;
}

/** 独立参照: すべての回文部分文字列のうち最長の長さ（全列挙）。 */
function longestPalindromicSubstringLength(s: string): number {
  let best = 1;
  for (let i = 0; i < s.length; i += 1) {
    for (let j = i + 1; j <= s.length; j += 1) {
      const part = s.slice(i, j);
      if (part.length > best && isPalindrome(part)) best = part.length;
    }
  }
  return s.length === 0 ? 0 : best;
}

/** 独立参照: 回文部分文字列の個数（全列挙）。 */
function countPalindromicSubstrings(s: string): number {
  let count = 0;
  for (let i = 0; i < s.length; i += 1) {
    for (let j = i + 1; j <= s.length; j += 1) {
      if (isPalindrome(s.slice(i, j))) count += 1;
    }
  }
  return count;
}

/** 独立参照: すべての回文分割（再帰）。 */
function allPalindromePartitions(s: string): string[][] {
  if (s.length === 0) return [[]];
  const result: string[][] = [];
  for (let end = 1; end <= s.length; end += 1) {
    const head = s.slice(0, end);
    if (!isPalindrome(head)) continue;
    for (const rest of allPalindromePartitions(s.slice(end))) {
      result.push([head, ...rest]);
    }
  }
  return result;
}

/** 独立参照: デコード方法の数。 */
function decodeWaysCount(s: string): number {
  if (s.length === 0) return 0;
  const dp = new Array<number>(s.length + 1).fill(0);
  dp[0] = 1;
  for (let i = 1; i <= s.length; i += 1) {
    if (s[i - 1] !== '0') dp[i] += dp[i - 1];
    if (
      i >= 2 &&
      s[i - 2] !== '0' &&
      Number(s.slice(i - 2, i)) >= 10 &&
      Number(s.slice(i - 2, i)) <= 26
    ) {
      dp[i] += dp[i - 2];
    }
  }
  return dp[s.length];
}

/** 独立参照: 単語分割の可否（素朴な再帰 + メモ化なしの全探索でも小さい）。 */
function canSegment(s: string, words: readonly string[]): boolean {
  const reachable = new Array<boolean>(s.length + 1).fill(false);
  reachable[0] = true;
  for (let i = 0; i < s.length; i += 1) {
    if (!reachable[i]) continue;
    for (const word of words) {
      if (word.length > 0 && s.startsWith(word, i)) {
        reachable[i + word.length] = true;
      }
    }
  }
  return reachable[s.length];
}

/** 独立参照: 編集距離の最小操作回数。 */
function levenshtein(a: string, b: string): number {
  const table: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = 0; i <= a.length; i += 1) table[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) table[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      table[i][j] = Math.min(
        table[i - 1][j] + 1,
        table[i][j - 1] + 1,
        table[i - 1][j - 1] + cost,
      );
    }
  }
  return table[a.length][b.length];
}

export const dpBacktrackingC: PropertySpec[] = [
  {
    id: 'longest-palindromic-subsequence',
    property: '最長回文部分列の長さは素朴な区間 DP と一致し、0〜|s| の範囲',
    raw: mapToText(textFrom('ABCD', 1, 10), (s) => s),
    check: ({ raw, actual }) => {
      const expected = longestPalindromicSubsequenceLength(raw.toUpperCase());
      assertEqual(actual, expected, 'LPS 長');
      assertTrue(expected >= 1 && expected <= raw.length, '範囲');
    },
  },
  {
    id: 'longest-palindromic-substring',
    property: '返された文字列は元の連続部分文字列の回文で、その長さが最長',
    raw: mapToText(textFrom('abcd', 1, 12), (s) => s),
    check: ({ raw, actual }) => {
      const best = longestPalindromicSubstringLength(raw);
      assertTrue(typeof actual === 'string', '出力が文字列ではない');
      const candidate = actual as string;
      assertTrue(candidate.length > 0, '空文字');
      assertTrue(candidate.length === best, `最長でない: ${candidate.length} != ${best}`);
      assertTrue(isPalindrome(candidate), `回文でない: ${candidate}`);
      assertTrue(raw.includes(candidate), `部分文字列でない: ${candidate}`);
    },
  },
  {
    id: 'palindromic-substrings',
    property: '回文部分文字列の個数は全列挙と一致',
    raw: mapToText(textFrom('abcd', 1, 12), (s) => s),
    check: ({ raw, actual }) => {
      assertEqual(actual, countPalindromicSubstrings(raw), '回文部分文字列の数');
    },
  },
  {
    id: 'palindrome-partitioning',
    property: 'すべての回文分割を重複なく列挙し、各分割の連結は元の文字列',
    raw: mapToText(textFrom('abc', 1, 6), (s) => s),
    check: ({ raw, actual }) => {
      const expected = allPalindromePartitions(raw);
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const parts = actual as string[][];
      assertEqual(parts.length, expected.length, '個数');
      for (const part of parts) {
        assertEqual(part.join(''), raw, '連結');
        for (const piece of part) assertTrue(isPalindrome(piece), `回文でない断片: ${piece}`);
      }
      assertUnorderedEqual(parts, expected, '分割');
    },
  },
  {
    id: 'decode-ways',
    property: 'デコード方法数は独立の DP と一致',
    raw: mapToText(textFrom('0123456789', 1, 12), (s) => s),
    check: ({ raw, actual }) => {
      assertEqual(actual, decodeWaysCount(raw), 'デコード方法数');
    },
  },
  {
    id: 'word-break',
    property: '辞書による分割可否は独立の到達可能性と一致',
    raw: mapToText(
      fc.tuple(textFrom('abc', 1, 10), fc.array(textFrom('abc', 1, 4), { minLength: 1, maxLength: 5 })).chain(
        ([s, words]) => fc.constant(`${s} | ${words.join(',')}`),
      ),
      (value) => value,
    ),
    check: ({ raw, actual }) => {
      const [textPart, dictPart] = raw.split('|');
      const s = textPart.trim();
      const words = dictPart
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean);
      assertEqual(actual, canSegment(s, words), '分割可否');
    },
  },
  {
    id: 'edit-distance',
    property: '編集距離は独立のレーベンシュタイン DP と一致し、|a| と |b| の差以下にならない',
    raw: mapToText(
      fc.tuple(textFrom('abc', 0, 6), textFrom('abc', 0, 6)),
      ([a, b]) => `${a} | ${b}`,
    ),
    check: ({ raw, actual }) => {
      const [aPart, bPart] = raw.split('|');
      const a = aPart.trim();
      const b = bPart.trim();
      const expected = levenshtein(a, b);
      assertEqual(actual, expected, '編集距離');
      assertTrue(expected >= Math.abs(a.length - b.length), '下界');
    },
  },
];
