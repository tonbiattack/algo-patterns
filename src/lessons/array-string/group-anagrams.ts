import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = word.split('').sort().join('');
    const bucket = groups.get(key);
    if (bucket) {
      bucket.push(word);
    } else {
      groups.set(key, [word]);
    }
  }
  const result = Array.from(groups.values()).map((g) => g.slice().sort());
  result.sort((a, b) => a[0].localeCompare(b[0]));
  return result;
}`;

const CODE_PYTHON = `def group_anagrams(words):
    groups = {}
    for word in words:
        key = ''.join(sorted(word))
        bucket = groups.get(key)
        if bucket is None:
            groups[key] = [word]
        else:
            bucket.append(word)
    result = [sorted(g) for g in groups.values()]
    result.sort(key=lambda g: g[0])
    return result`;

const CODE_GO = `import (
	"sort"
	"strings"
)

func groupAnagrams(words []string) [][]string {
	groups := map[string][]string{}
	order := []string{}
	for _, word := range words {
		chars := strings.Split(word, "")
		sort.Strings(chars)
		key := strings.Join(chars, "")
		if _, ok := groups[key]; !ok {
			order = append(order, key)
		}
		groups[key] = append(groups[key], word)
	}
	result := [][]string{}
	for _, key := range order {
		g := groups[key]
		sort.Strings(g)
		result = append(result, g)
	}
	sort.Slice(result, func(i int, j int) bool {
		return result[i][0] < result[j][0]
	})
	return result
}`;

function parse(raw: string): string[] {
  const words = raw
    .split(/[\s,]+/)
    .map((w) => w.trim())
    .filter(Boolean)
    .map((w) => parseText(w, { min: 1, max: 12, name: '単語' }));
  if (words.length < 1) throw new InputError('単語を 1 つ以上入力してください。');
  if (words.length > 10) throw new InputError('図で見やすいように、単語は 10 個までにしてください。');
  for (const w of words) {
    if (!/^[a-z]+$/.test(w)) throw new InputError('単語は英小文字 a-z のみで入力してください。');
  }
  return words;
}

function signature(word: string): string {
  return word.split('').sort().join('');
}

function run(raw: string) {
  const words = parse(raw);
  const t = new TraceBuilder();
  const groups = new Map<string, string[]>();

  t.push(2, 'アナグラム（並べ替えると同じになる語）をまとめるための map を用意する。', {
    arrays: [arr(words, { label: 'words' })],
  }, { vars: vars(['語数', words.length]) });

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    t.push(3, 'words[' + String(i) + '] = "' + word + '" を見る。', {
      arrays: [arr(words, { label: 'words', pointers: [{ index: i, label: 'i', tone: 'active' as const }], marks: [{ index: i, tone: 'active' as const }] })],
    }, { vars: vars(['i', i], ['word', word]) });

    const key = signature(word);
    t.push(4, '文字を並べ替えた署名 key = "' + key + '" を作る。同じ key ならアナグラム。', {
      arrays: [arr(words, { label: 'words', pointers: [{ index: i, label: 'i', tone: 'active' as const }], marks: [{ index: i, tone: 'active' as const }] })],
    }, { vars: vars(['word', word], ['key', key, 'compare']) });

    const bucket = groups.get(key);
    if (bucket) {
      bucket.push(word);
      t.push(7, 'key "' + key + '" のグループがあるので "' + word + '" を追加する。', {
        arrays: [arr(words, { label: 'words', pointers: [{ index: i, label: 'i', tone: 'active' as const }] })],
        maps: [mapOf(Array.from(groups.entries()).map(([k, v]) => [k, v.join(','), k === key ? 'active' : 'muted'] as [string | number, string | number, 'active' | 'muted']), { label: 'groups' })],
      }, { vars: vars(['key', key], ['グループ', bucket.join(','), 'active']) });
    } else {
      groups.set(key, [word]);
      t.push(9, 'key "' + key + '" は初めてなので、新しいグループを作る。', {
        arrays: [arr(words, { label: 'words', pointers: [{ index: i, label: 'i', tone: 'active' as const }] })],
        maps: [mapOf(Array.from(groups.entries()).map(([k, v]) => [k, v.join(','), k === key ? 'active' : 'muted'] as [string | number, string | number, 'active' | 'muted']), { label: 'groups' })],
      }, { vars: vars(['key', key, 'active']) });
    }
  }

  const result = Array.from(groups.values()).map((g) => g.slice().sort());
  result.sort((a, b) => a[0].localeCompare(b[0]));
  t.push(12, '各グループ内をソートし、グループも先頭語でソートして出力を確定する。', {
    arrays: [arr(result.map((g) => '[' + g.join(',') + ']'), { label: 'result', marks: result.map((_, idx) => ({ index: idx, tone: 'done' as const })) })],
  }, { vars: vars(['グループ数', result.length, 'done']) });

  return t.done(JSON.stringify(result));
}

export const groupAnagramsLesson: Lesson = {
  id: 'group-anagrams',
  plate: 55,
  title: 'アナグラムのグループ化',
  pattern: 'Hash Map — 署名でグループ化',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '並べ替えた署名を鍵にして、アナグラム同士を同じグループへまとめる。',
  tags: ['Hash Map', '文字列', 'アナグラム'],
  problem:
    '英小文字の単語の配列 words が与えられる。並べ替えると互いに一致する単語（アナグラム）同士をまとめ、グループの配列として返せ。出力は各グループ内を辞書順に並べ、グループ同士も先頭の単語の辞書順に並べた JSON 文字列とする。',
  inputSpec: '単語をカンマまたは空白区切りで 1 行で与える。例: eat, tea, tan, ate, nat, bat',
  outputSpec: 'グループ化した結果の JSON 文字列（例: [["ant","nat"],["ate","eat","tea"],["bat"]]）。',
  constraints: ['1 ≤ words.length ≤ 10^4（図では 10 個まで）', '1 ≤ 各単語の長さ ≤ 100（図では 12 文字まで）', '単語は英小文字 a-z のみ'],
  applicability: [
    '「並べ替えると同じ」という同値関係で要素を分類したい。',
    '単語ごとに正規化した鍵（署名）を作れる。',
    'グループの所属だけが必要で、元の順序は重要でない。',
  ],
  counterexamples: [
    '大文字小文字やアクセントを同一視するなら、署名を作る前に正規化ルールが必要。',
    '単語が非常に長い場合、ソート署名 O(k log k) より文字頻度署名 O(k) が有利になることがある。',
  ],
  insight:
    'アナグラムは文字をソートすると同じ文字列（署名）になる。署名をハッシュマップの鍵にすれば、同じ仲間が自然に同じバケツへ集まる。',
  pitfalls: [
    '出力の順序が問題文で未指定だと比較が難しい。この教材では確定した順序で返す。',
    '元の単語を壊さないように、署名はコピーしてから作る。',
    '空文字列も有効な入力になりうる（この教材の制約では 1 文字以上）。',
  ],
  complexity: { time: 'O(n * k log k)', space: 'O(n * k)', note: 'n は単語数、k は単語の最大長。頻度署名なら O(n*k)。' },
  bruteForce: {
    name: '全ペアを比較する',
    time: 'O(n^2 * k log k)',
    space: 'O(n * k)',
    description: '未分類の単語どうしを毎回並べ替えて比べる。同じ比較を繰り返し、数が増えると遅い。',
  },
  defaultInput: 'eat, tea, tan, ate, nat, bat',
  presets: [
    { label: '基本', input: 'eat, tea, tan, ate, nat, bat' },
    { label: '同じ語だけ', input: 'abc, bca, cab' },
    { label: '全部別', input: 'a, b, c' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'eat, tea, tan, ate, nat, bat', expect: '[["ate","eat","tea"],["bat"],["nat","tan"]]' },
    { label: '1 つだけ', input: 'abc', expect: '[["abc"]]' },
    { label: '空に近い境界', input: 'ab, ba', expect: '[["ab","ba"]]' },
    { label: '全部別', input: 'a, b, c', expect: '[["a"],["b"],["c"]]' },
  ],
  related: ['anagram-window', 'most-frequent-number'],
};
