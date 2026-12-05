import type { Lesson } from '../../engine/lesson';
import { arr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function anagramWindow(s: string, p: string): number {
  if (p.length > s.length) return -1;
  const need: number[] = Array(26).fill(0);
  const win: number[] = Array(26).fill(0);
  for (let i = 0; i < p.length; i++) {
    need[p.charCodeAt(i) - 97]++;
    win[s.charCodeAt(i) - 97]++;
  }
  let match = 0;
  for (let i = 0; i < 26; i++) {
    if (need[i] === win[i]) match++;
  }
  if (match === 26) return 0;
  for (let right = p.length; right < s.length; right++) {
    const add = s.charCodeAt(right) - 97;
    const leftIdx = right - p.length;
    const rem = s.charCodeAt(leftIdx) - 97;
    if (win[add] === need[add]) match--;
    win[add]++;
    if (win[add] === need[add]) match++;
    if (win[rem] === need[rem]) match--;
    win[rem]--;
    if (win[rem] === need[rem]) match++;
    if (match === 26) return leftIdx + 1;
  }
  return -1;
}`;

const CODE_PYTHON = `def anagram_window(s, p):
    if len(p) > len(s):
        return -1
    need = [0] * 26
    win = [0] * 26
    for i in range(len(p)):
        need[ord(p[i]) - 97] += 1
        win[ord(s[i]) - 97] += 1
    match = 0
    for i in range(26):
        if need[i] == win[i]:
            match += 1
    if match == 26:
        return 0
    for right in range(len(p), len(s)):
        add = ord(s[right]) - 97
        left_idx = right - len(p)
        rem = ord(s[left_idx]) - 97
        if win[add] == need[add]:
            match -= 1
        win[add] += 1
        if win[add] == need[add]:
            match += 1
        if win[rem] == need[rem]:
            match -= 1
        win[rem] -= 1
        if win[rem] == need[rem]:
            match += 1
        if match == 26:
            return left_idx + 1
    return -1`;

const CODE_GO = `func anagramWindow(s string, p string) int {
	if len(p) > len(s) {
		return -1
	}
	need := make([]int, 26)
	win := make([]int, 26)
	for i := 0; i < len(p); i++ {
		need[p[i]-'a']++
		win[s[i]-'a']++
	}
	match := 0
	for i := 0; i < 26; i++ {
		if need[i] == win[i] {
			match++
		}
	}
	if match == 26 {
		return 0
	}
	for right := len(p); right < len(s); right++ {
		add := int(s[right] - 'a')
		leftIdx := right - len(p)
		rem := int(s[leftIdx] - 'a')
		if win[add] == need[add] {
			match--
		}
		win[add]++
		if win[add] == need[add] {
			match++
		}
		if win[rem] == need[rem] {
			match--
		}
		win[rem]--
		if win[rem] == need[rem] {
			match++
		}
		if match == 26 {
			return leftIdx + 1
		}
	}
	return -1
}`;

interface Input {
  s: string;
  p: string;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「文字列s | 文字列p」の形式です（例: cbaebabacd | abc）。');
  }
  const s = parseText(parts[0], { min: 1, max: 20, name: 's' });
  const p = parseText(parts[1], { min: 1, max: 20, name: 'p' });
  if (!/^[a-z]+$/.test(s) || !/^[a-z]+$/.test(p)) {
    throw new InputError('s と p は英小文字 a-z のみで入力してください。');
  }
  return { s, p };
}

function run(raw: string) {
  const { s, p } = parse(raw);
  const t = new TraceBuilder();
  const sArr = s.split('');
  if (p.length > s.length) {
    t.push(2, 'p が s より長いので、アナグラムの窓は存在しない。', {
      arrays: [arr(sArr, { label: 's' })],
    }, { vars: vars(['|s|', s.length], ['|p|', p.length], ['答え', -1, 'warn']) });
    return t.done('-1');
  }

  const need = Array(26).fill(0);
  const win = Array(26).fill(0);
  for (let i = 0; i < p.length; i++) {
    need[p.charCodeAt(i) - 97]++;
    win[s.charCodeAt(i) - 97]++;
  }
  t.push(5, '最初の窓 [0, ' + String(p.length - 1) + '] の文字数を数え、p の必要数 need と比べる準備をする。', {
    arrays: [arr(sArr, { label: 's', ranges: [range(0, p.length - 1, 'window', 'active')] })],
  }, { vars: vars(['|p|', p.length]) });

  let match = 0;
  for (let i = 0; i < 26; i++) {
    if (need[i] === win[i]) match++;
  }
  t.push(10, '26 文字のうち、必要数と一致している種類数 match = ' + String(match) + '。', {
    arrays: [arr(sArr, { label: 's', ranges: [range(0, p.length - 1, 'window', 'active')] })],
  }, { vars: vars(['match', match, match === 26 ? 'done' : 'compare']) });

  if (match === 26) {
    t.push(13, 'match が 26 なので、先頭の窓がアナグラム。index 0 を返す。', {
      arrays: [arr(sArr, { label: 's', ranges: [range(0, p.length - 1, 'answer', 'done')] })],
    }, { vars: vars(['答え', 0, 'done']) });
    return t.done('0');
  }

  for (let right = p.length; right < s.length; right++) {
    const add = s.charCodeAt(right) - 97;
    const leftIdx = right - p.length;
    const rem = s.charCodeAt(leftIdx) - 97;
    t.push(14, '窓を 1 つ右へずらす。右から \'' + s[right] + '\' を入れ、左から \'' + s[leftIdx] + '\' を出す。', {
      arrays: [arr(sArr, { label: 's', ranges: [range(leftIdx + 1, right, 'new window', 'active')], marks: [{ index: right, tone: 'active' as const }, { index: leftIdx, tone: 'warn' as const }] })],
    }, { vars: vars(['right', right], ['left', leftIdx], ['add', s[right]], ['remove', s[leftIdx]]) });

    if (win[add] === need[add]) match--;
    win[add]++;
    if (win[add] === need[add]) match++;
    if (win[rem] === need[rem]) match--;
    win[rem]--;
    if (win[rem] === need[rem]) match++;

    t.push(24, '文字数を更新したあとの match = ' + String(match) + '。', {
      arrays: [arr(sArr, { label: 's', ranges: [range(leftIdx + 1, right, 'window', match === 26 ? 'done' : 'active')] })],
    }, { vars: vars(['match', match, match === 26 ? 'done' : 'compare']) });

    if (match === 26) {
      t.push(25, 'match が 26 になった。開始位置 ' + String(leftIdx + 1) + ' を返す。', {
        arrays: [arr(sArr, { label: 's', ranges: [range(leftIdx + 1, right, 'answer', 'done')] })],
      }, { vars: vars(['答え', leftIdx + 1, 'done']) });
      return t.done(String(leftIdx + 1));
    }
  }

  t.push(27, '最後まで見ても一致しなかったので -1。', {
    arrays: [arr(sArr, { label: 's' })],
  }, { vars: vars(['答え', -1, 'warn']) });
  return t.done('-1');
}

export const anagramWindowLesson: Lesson = {
  id: 'anagram-window',
  plate: 54,
  title: 'アナグラムの窓',
  pattern: 'Sliding Window — 固定長の文字頻度',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '固定長の窓を 1 文字ずつずらし、文字頻度が一致した位置を探す。',
  tags: ['Sliding Window', '文字列', '頻度カウント'],
  problem:
    '英小文字の文字列 s と p が与えられる。s の中で、p を並べ替えると一致する連続部分文字列（アナグラム）が最初に現れる開始位置（0 始まり）を返せ。存在しなければ -1 を返せ。',
  inputSpec: '文字列 s と p を「|」で区切って 1 行で与える。例: cbaebabacd | abc',
  outputSpec: '最初に見つかった開始位置。見つからなければ -1。',
  constraints: ['1 ≤ s.length, p.length ≤ 10^4（図では 20 文字まで）', 's と p は英小文字 a-z のみ', '返すのは最初の 1 箇所'],
  applicability: [
    '長さが固定された部分文字列について、文字の構成（多重集合）が一致するか調べたい。',
    '窓を 1 つずらすたびに変化するのは入る文字と出る文字の 2 文字だけ。',
    'アルファベットのように種類数が小さく、頻度表を持てる。',
  ],
  counterexamples: [
    '窓の長さが可変で「条件を満たす最短/最長」を求める問題は、伸縮するスライディングウィンドウになる。',
    '文字種が非常に多い（Unicode 全般）場合は配列ではなくハッシュマップで頻度を持つ。',
  ],
  insight:
    '長さ p の窓を右へ 1 つずらすと、1 文字が入って 1 文字が出るだけで、窓全体を数え直す必要がない。26 文字の頻度がすべて一致したらアナグラムなので、一致している文字種の数 match を保つと判定が軽い。',
  pitfalls: [
    '窓から出る文字を減らす前に match を崩す判定をする。順序を間違えると一致数がずれる。',
    '最初の窓（位置 0）も忘れずに判定する。',
    'p が s より長い場合は即 -1。',
  ],
  complexity: { time: 'O(|s| + |p|)', space: 'O(1)（アルファベット 26 種固定）', note: '文字種が k 種なら空間 O(k)。' },
  bruteForce: {
    name: '窓ごとに並べ替えて比較する',
    time: 'O((|s|-|p|+1) * |p| log |p|)',
    space: 'O(|p|)',
    description: '各位置で部分文字列を取り出してソートし、p のソート結果と比べる。窓をずらしても情報を再利用できない。',
  },
  defaultInput: 'cbaebabacd | abc',
  presets: [
    { label: '基本', input: 'cbaebabacd | abc' },
    { label: '先頭で一致', input: 'abcbad | abc' },
    { label: '見つからない', input: 'hello | xyz' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'cbaebabacd | abc', expect: '0' },
    { label: '途中で一致', input: 'xbcdayz | bcd', expect: '1' },
    { label: '見つからない', input: 'hello | xyz', expect: '-1' },
    { label: '同じ長さ', input: 'abcd | dcba', expect: '0' },
  ],
  related: ['longest-unique-substring', 'group-anagrams'],
};
