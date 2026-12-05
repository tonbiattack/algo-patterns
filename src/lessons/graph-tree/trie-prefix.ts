import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface TrieInput {
  words: string[];
  prefix: string;
}

function parse(raw: string): TrieInput {
  const [wordsPart, prefixPart] = raw.split('|');
  if (prefixPart === undefined) {
    throw new InputError('入力は「単語列 | 接頭辞」の形式です（例: apple, app, ape | ap）。');
  }
  const words = wordsPart
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (words.length === 0) throw new InputError('単語を 1 つ以上入力してください（例: apple, app, ape | ap）。');
  for (const w of words) {
    if (!/^[a-z]+$/.test(w)) {
      throw new InputError(`「${w}」は使えません。単語は英小文字 a-z のみで入力してください。`);
    }
    if (w.length > 10) throw new InputError(`単語「${w}」は 10 文字以内にしてください。`);
  }
  if (words.length > 10) throw new InputError('単語は 10 個までにしてください。');
  if (new Set(words).size !== words.length) {
    throw new InputError('同じ単語が重複しています。1 回ずつ入力してください。');
  }

  const prefix = prefixPart.trim();
  if (prefix === '' || !/^[a-z]+$/.test(prefix)) {
    throw new InputError('接頭辞は英小文字 a-z の 1 文字以上で入力してください（例: ap）。');
  }
  return { words, prefix };
}

type TrieNode = {
  children: Map<string, TrieNode>;
  count: number; // number of words passing through / ending here
  end: number; // number of words ending here
};

function run(raw: string): Trace {
  const { words, prefix } = parse(raw);
  const t = new TraceBuilder();
  const root: TrieNode = { children: new Map(), count: 0, end: 0 };

  // helper to render the trie as a flat path table (rows of edges)
  const collectEdges = (): { from: string; ch: string; to: string; pass: number; end: number }[] => {
    const res: { from: string; ch: string; to: string; pass: number; end: number }[] = [];
    const walk = (node: TrieNode, name: string) => {
      const keys = [...node.children.keys()].sort();
      for (const ch of keys) {
        const child = node.children.get(ch)!;
        const childName = name === 'root' ? ch : name + ch;
        res.push({ from: name, ch, to: childName, pass: child.count, end: child.end });
        walk(child, childName);
      }
    };
    walk(root, 'root');
    return res;
  };

  const frame = (currentPath: string, note: string) => {
    const edges = collectEdges();
    const entries = edges.map((e) => [e.to, `pass=${e.pass}${e.end > 0 ? ` end=${e.end}` : ''}`] as [string, string]);
    return {
      arrays: [
        arr(currentPath === '' ? ['(root)'] : ['(root)', ...currentPath.split('')], {
          label: '現在の経路',
        }),
      ],
      maps: [
        mapOf(entries.length > 0 ? entries : [['(空)', 'まだノードなし']], {
          label: 'Trie ノード（キー=経路, 値=通過数/終端数）',
        }),
      ],
      caption: note,
    };
  };

  t.push(
    2,
    '空の Trie（root）を用意する。単語を 1 文字ずつ挿入していく。',
    frame('', '初期状態'),
    { vars: vars(['単語数', words.length], ['接頭辞', prefix]) },
  );

  for (const word of words) {
    let node = root;
    let path = '';
    t.push(
      4,
      `単語 "${word}" の挿入を始める。root からたどる。`,
      frame(path, `挿入: ${word}`),
      { vars: vars(['word', word, 'active']) },
    );
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      if (!node.children.has(ch)) {
        node.children.set(ch, { children: new Map(), count: 0, end: 0 });
        t.push(
          8,
          `文字 '${ch}' の子ノードが無いので新しく作る。`,
          frame(path + ch, `${word}: '${ch}' を作成`),
          { vars: vars(['word', word], ['文字', ch, 'compare'], ['位置', i]) },
        );
      } else {
        t.push(
          8,
          `文字 '${ch}' の子ノードは既にあるので、そのまま進む。`,
          frame(path + ch, `${word}: '${ch}' は既存`),
          { vars: vars(['word', word], ['文字', ch], ['位置', i]) },
        );
      }
      node = node.children.get(ch)!;
      node.count++;
      path += ch;
      t.push(
        10,
        `ノード "${path}" の通過数を ${node.count} に増やす。`,
        frame(path, `${word}: "${path}" pass=${node.count}`),
        { vars: vars(['word', word], ['経路', path], ['pass', node.count, 'done']) },
      );
    }
    node.end++;
    t.push(
      13,
      `"${word}" の終端を記録する（end=${node.end}）。`,
      frame(path, `${word} 挿入完了`),
      { vars: vars(['word', word, 'done'], ['終端', path]) },
    );
  }

  // search prefix
  let node: TrieNode | null = root;
  let path = '';
  let found = true;
  t.push(
    17,
    `接頭辞 "${prefix}" を root からたどる。`,
    frame('', `接頭辞探索: ${prefix}`),
    { vars: vars(['prefix', prefix, 'active']) },
  );
  for (let i = 0; i < prefix.length; i++) {
    const ch = prefix[i];
    if (node && node.children.has(ch)) {
      node = node.children.get(ch)!;
      path += ch;
      t.push(
        20,
        `文字 '${ch}' が見つかった。経路 "${path}"（pass=${node.count}）へ進む。`,
        frame(path, `prefix: '${ch}' OK`),
        { vars: vars(['prefix', prefix], ['文字', ch, 'done'], ['pass', node.count]) },
      );
    } else {
      t.push(
        22,
        `文字 '${ch}' の子ノードが無い。接頭辞 "${prefix}" を持つ単語は存在しない。`,
        frame(path, `prefix: '${ch}' が見つからない`),
        { vars: vars(['prefix', prefix], ['文字', ch, 'warn'], ['答え', 0, 'warn']) },
      );
      node = null;
      found = false;
      break;
    }
  }

  const answer = found && node ? node.count : 0;
  if (found && node) {
    t.push(
      23,
      `接頭辞 "${prefix}" のノードに到達した。この経路を通った単語数は ${answer}。`,
      frame(path, `完了: ${answer} 件`),
      { vars: vars(['prefix', prefix], ['答え', answer, 'done']) },
    );
  } else {
    t.push(
      23,
      `接頭辞 "${prefix}" は見つからなかった。答えは 0。`,
      frame(path, '完了: 0 件'),
      { vars: vars(['prefix', prefix], ['答え', 0, 'warn']) },
    );
  }

  return t.done(String(answer));
}

export const triePrefix: Lesson = {
  id: 'trie-prefix',
  plate: 24,
  title: 'Trie で接頭辞を数える',
  pattern: 'Trie — 接頭辞木',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '単語を文字ごとに木へ挿入し、共通の接頭辞を共有する。接頭辞ノードの通過数が答えになる。',
  tags: ['Trie', '文字列', '接頭辞', '木'],
  problem:
    '辞書に単語を登録し、ある接頭辞で始まる単語がいくつあるかを調べたい。\n\n単語の列と接頭辞が与えられる。すべての単語を Trie に挿入したあと、その接頭辞で始まる単語の数を返せ。',
  inputSpec:
    '「単語列 | 接頭辞」の形式で入力する。単語は英小文字・カンマ区切り。例: apple, app, ape | ap',
  outputSpec: '接頭辞で始まる単語の数を整数で返す。',
  constraints: ['1 ≤ 単語数 ≤ 10', '各単語は英小文字 a-z、1〜10 文字', '接頭辞は英小文字 a-z、1 文字以上'],
  applicability: [
    '多くの文字列に対して接頭辞検索（prefix search）を繰り返す。',
    '共通の先頭部分を共有してメモリや比較回数を節約したい。',
    '補完候補の件数や存在判定を高速に行いたい。',
  ],
  counterexamples: [
    '単語が数個で検索も 1 回だけ → 配列を線形に調べる方が実装は簡単。',
    '部分文字列（途中一致）を探したい → Trie は先頭からの一致が前提。接尾辞木など別構造が要る。',
    '大文字小文字や Unicode 正規化が絡む → 文字の扱いを先に決めないとノードが分裂する。',
  ],
  insight:
    'Trie は同じ接頭辞を 1 本の経路として共有する。挿入時に通過したノードの count を増やしておけば、接頭辞ノードに到達した時点の count が「その接頭辞で始まる単語数」になる。各単語の挿入・検索は文字数に比例し、単語数の総当たり比較を避けられる。',
  pitfalls: [
    'ノードの count は「この経路を通った単語数」。終端フラグ end とは別に持つと数えやすい。',
    '同じ単語が複数回与えられる仕様なら count の増やし方が変わる（この教材は重複なしを想定）。',
    '接頭辞の途中で子が見つからなかったら即 0。最後までたどって初めて count を返す。',
  ],
  complexity: { time: 'O(総文字数 + 接頭辞長)', space: 'O(総文字数)', note: '挿入は各文字につき 1 ノード処理、検索は接頭辞の長さ分だけたどる。' },
  bruteForce: {
    name: '各単語の先頭を毎回文字列比較する',
    time: 'O(単語数 × 接頭辞長)',
    space: 'O(1)',
    description: '毎回 startsWith を全単語に当てる方法。検索が 1 回なら十分だが、検索が増えると同じ比較を繰り返す。Trie は挿入コストを払って検索を軽くする。',
  },
  defaultInput: 'apple, app, ape | ap',
  presets: [
    { label: '基本', input: 'apple, app, ape | ap' },
    { label: '一致なし', input: 'cat, car, dog | dox' },
    { label: '完全一致を含む', input: 'to, tea, ted, ten | te' },
  ],
  code: {
    ts: `type TrieNode = { children: Map<string, TrieNode>; count: number };

function countPrefix(words: string[], prefix: string): number {
  const root: TrieNode = { children: new Map(), count: 0 };

  for (const word of words) {
    let node = root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, { children: new Map(), count: 0 });
      }
      node = node.children.get(ch)!;
      node.count++;
    }
  }

  let node: TrieNode | undefined = root;
  for (const ch of prefix) {
    node = node.children.get(ch);
    if (!node) return 0;
  }
  return node.count;
}`,
    python: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.count = 0

def count_prefix(words, prefix):
    root = TrieNode()

    for word in words:
        node = root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
            node.count += 1

    node = root
    for ch in prefix:
        if ch not in node.children:
            return 0
        node = node.children[ch]
    return node.count`,
    go: `type TrieNode struct {
	children map[rune]*TrieNode
	count    int
}

func countPrefix(words []string, prefix string) int {
	root := &TrieNode{children: map[rune]*TrieNode{}}

	for _, word := range words {
		node := root
		for _, ch := range word {
			if node.children[ch] == nil {
				node.children[ch] = &TrieNode{children: map[rune]*TrieNode{}}
			}
			node = node.children[ch]
			node.count++
		}
	}

	node := root
	for _, ch := range prefix {
		next := node.children[ch]
		if next == nil {
			return 0
		}
		node = next
	}
	return node.count
}`,
  },
  run,
  cases: [
    { label: '基本', input: 'apple, app, ape | ap', expect: '3' },
    { label: '一致なし', input: 'cat, car, dog | dox', expect: '0' },
    { label: '完全一致を含む', input: 'to, tea, ted, ten | te', expect: '3' },
    { label: '1 文字', input: 'a, ab, abc | a', expect: '3' },
  ],
  related: ['tree-dfs', 'tree-level-order'],
};
