import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): string {
  const s = parseText(raw, { min: 1, max: 6, name: '文字列' });
  if (!/^[a-z]+$/.test(s)) {
    throw new InputError('文字列は英小文字 a-z のみで入力してください（例: aab）。');
  }
  return s;
}

function isPalindrome(s: string, l: number, r: number): boolean {
  while (l < r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

function formatParts(parts: string[][]): string {
  return parts.map((p) => `[${p.join(',')}]`).join(' ');
}

export function solve(s: string): string[][] {
  const res: string[][] = [];
  const cur: string[] = [];
  function dfs(start: number) {
    if (start === s.length) {
      res.push([...cur]);
      return;
    }
    for (let end = start; end < s.length; end++) {
      if (isPalindrome(s, start, end)) {
        cur.push(s.slice(start, end + 1));
        dfs(end + 1);
        cur.pop();
      }
    }
  }
  dfs(0);
  return res;
}

function run(raw: string): Trace {
  const s = parse(raw);
  const t = new TraceBuilder();
  const res: string[][] = [];
  const cur: string[] = [];
  const chars = s.split('');

  t.push(1, `文字列 "${s}" を回文の断片に分割する全組み合わせを探す。`, {
    arrays: [arr(chars, { label: 's' })],
  }, { vars: vars(['s', `"${s}"`]) });

  function dfs(start: number) {
    if (start === s.length) {
      res.push([...cur]);
      t.push(11, `末尾に到達。分割 [${cur.join(',')}] を記録する。`, {
        arrays: [arr(chars, { label: 's', marks: chars.map((_, i) => ({ index: i, tone: 'done' as const })) })],
      }, { vars: vars(['partition', `[${cur.join(',')}]`, 'done'], ['結果数', res.length]) });
      return;
    }
    for (let end = start; end < s.length; end++) {
      const piece = s.slice(start, end + 1);
      const ok = isPalindrome(s, start, end);
      t.push(5, `"${piece}" (s[${start}..${end}]) を確認: ${ok ? '回文なので進む' : '回文ではないので枝刈り'}。`, {
        arrays: [arr(chars, {
          label: 's',
          marks: chars.map((_, i) => {
            if (i >= start && i <= end) return { index: i, tone: ok ? 'active' as const : 'warn' as const };
            if (i < start) return { index: i, tone: 'done' as const };
            return { index: i, tone: 'muted' as const };
          }),
          pointers: [ptr(start, 'start', 'active'), ptr(end, 'end', 'compare')],
        })],
      }, { vars: vars(['start', start], ['end', end], ['piece', `"${piece}"`], ['回文', ok ? 'yes' : 'no']) });

      if (ok) {
        cur.push(piece);
        t.push(7, `"${piece}" を選んで次の位置 ${end + 1} へ。current=[${cur.join(',')}]`, {
          arrays: [arr(chars, {
            label: 's',
            marks: chars.map((_, i) => (i >= start && i <= end ? { index: i, tone: 'active' as const } : i < start ? { index: i, tone: 'done' as const } : { index: i, tone: 'muted' as const })),
            pointers: [ptr(end + 1 < s.length ? end + 1 : s.length - 1, 'next', 'active')],
          })],
        }, { vars: vars(['current', `[${cur.join(',')}]`], ['next', end + 1]) });
        dfs(end + 1);
        cur.pop();
        t.push(9, `バックトラック: "${piece}" を外す。current=[${cur.join(',')}]`, {
          arrays: [arr(chars, {
            label: 's',
            marks: chars.map((_, i) => (i < start ? { index: i, tone: 'done' as const } : { index: i, tone: 'muted' as const })),
            pointers: [ptr(start, 'start', 'warn')],
          })],
        }, { vars: vars(['戻した', `"${piece}"`], ['current', `[${cur.join(',')}]`]) });
      }
    }
  }

  dfs(0);

  t.push(13, `全探索完了。${res.length} 個の分割が見つかった。`, {
    arrays: [arr(chars, { label: 's', marks: chars.map((_, i) => ({ index: i, tone: 'done' as const })) })],
  }, { vars: vars(['output', formatParts(res), 'done']) });

  return t.done(formatParts(res));
}

export const palindromePartitioning: Lesson = {
  id: 'palindrome-partitioning',
  plate: 153,
  title: 'Palindrome Partitioning',
  pattern: '回文判定＋分割のバックトラック',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '文字列をすべて回文の断片に分割する方法を、左から切り口を試すバックトラックで列挙する。',
  tags: ['バックトラック', '回文', '文字列', '分割'],
  problem:
    '英小文字の文字列 s が与えられる。s を分割して、すべての部分文字列が回文になるような分割方法をすべて求めよ。\n\n例: "aab" なら ["a","a","b"] と ["aa","b"]。',
  inputSpec: '英小文字の文字列 1 つ（例: "aab"）。長さは 1〜6 を想定。',
  outputSpec: '各分割を [a,a,b] の形で、空白区切りで並べる（例: [a,a,b] [aa,b]）。',
  constraints: ['1 ≤ s.length ≤ 6', 's は英小文字のみ'],
  applicability: [
    '文字列を条件を満たす断片に切り分ける全列挙',
    '切り口を左から順に試し、条件を満たさない枝を刈れるとき',
  ],
  counterexamples: [
    '分割の個数だけ欲しいなら DP で数え上げる方が軽い',
    '文字列が長いと分割数が爆発する（指数的）',
  ],
  insight:
    'start 位置から右へ end を伸ばし、s[start..end] が回文のときだけ採用して start=end+1 へ進む。回文でない切り口はその先を見なくてよいので枝刈りになる。',
  pitfalls: [
    '回文判定の境界（start/end の inclusive）を取り違えやすい',
    'バックトラック時に current のコピーを記録しないと参照共有で壊れる',
    'start が文字列長に達したときだけ解として記録する',
  ],
  complexity: { time: 'O(n * 2^n)', space: 'O(n)', note: '最悪ですべての切り方を試す。再帰の深さは n' },
  defaultInput: 'aab',
  presets: [
    { label: '基本', input: 'aab' },
    { label: '全部同じ', input: 'aaa' },
    { label: '回文なし', input: 'abc' },
  ],
  code: {
    ts: `function partition(s: string): string[][] {
  const res: string[][] = [];
  const cur: string[] = [];
  const isPal = (l: number, r: number) => {
    while (l < r) {
      if (s[l] !== s[r]) return false;
      l++; r--;
    }
    return true;
  };
  function dfs(start: number) {
    if (start === s.length) {
      res.push([...cur]);
      return;
    }
    for (let end = start; end < s.length; end++) {
      if (isPal(start, end)) {
        cur.push(s.slice(start, end + 1));
        dfs(end + 1);
        cur.pop();
      }
    }
  }
  dfs(0);
  return res;
}`,
    python: `def partition(s):
    res = []
    cur = []

    def is_pal(l, r):
        while l < r:
            if s[l] != s[r]:
                return False
            l += 1
            r -= 1
        return True

    def dfs(start):
        if start == len(s):
            res.append(cur[:])
            return
        for end in range(start, len(s)):
            if is_pal(start, end):
                cur.append(s[start:end + 1])
                dfs(end + 1)
                cur.pop()

    dfs(0)
    return res`,
    go: `func partition(s string) [][]string {
  res := [][]string{}
  cur := []string{}
  isPal := func(l, r int) bool {
    for l < r {
      if s[l] != s[r] {
        return false
      }
      l++
      r--
    }
    return true
  }
  var dfs func(int)
  dfs = func(start int) {
    if start == len(s) {
      tmp := append([]string{}, cur...)
      res = append(res, tmp)
      return
    }
    for end := start; end < len(s); end++ {
      if isPal(start, end) {
        cur = append(cur, s[start:end+1])
        dfs(end + 1)
        cur = cur[:len(cur)-1]
      }
    }
  }
  dfs(0)
  return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: 'aab', expect: '[a,a,b] [aa,b]' },
    { label: '全部同じ', input: 'aaa', expect: '[a,a,a] [a,aa] [aa,a] [aaa]' },
    { label: '回文なし', input: 'abc', expect: '[a,b,c]' },
    { label: '1文字', input: 'a', expect: '[a]' },
  ],
  related: ['subsets', 'combinations'],
};
