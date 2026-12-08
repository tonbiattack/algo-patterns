import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

type Op = { kind: 'add' | 'search'; word: string };

function parse(raw: string): Op[] {
  const lines = raw.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
  if (lines.length === 0) throw new InputError('操作を1行ずつ入力してください（例: addWord bad / search .ad）。');
  if (lines.length > 12) throw new InputError('操作は 12 個までにしてください。');
  const ops: Op[] = [];
  for (const line of lines) {
    const mAdd = line.match(/^addWord\s+([a-z.]+)$/i);
    const mSearch = line.match(/^search\s+([a-z.]+)$/i);
    if (mAdd) {
      const w = mAdd[1];
      if (w.length < 1 || w.length > 10) throw new InputError(`単語 "${w}" は 1〜10 文字にしてください。`);
      if (!/^[a-z]+$/.test(w)) throw new InputError('addWord の単語は英小文字 a-z のみです。');
      ops.push({ kind: 'add', word: w });
    } else if (mSearch) {
      const w = mSearch[1];
      if (w.length < 1 || w.length > 10) throw new InputError(`検索語 "${w}" は 1〜10 文字にしてください。`);
      if (!/^[a-z.]+$/.test(w)) throw new InputError('search は英小文字と "." のみです。');
      ops.push({ kind: 'search', word: w });
    } else {
      throw new InputError(`行「${line}」が読めません。"addWord word" または "search word" の形式にしてください。`);
    }
  }
  return ops;
}

type TrieNode = { children: Map<string, TrieNode>; end: boolean };

function run(raw: string): Trace {
  const ops = parse(raw);
  const t = new TraceBuilder();
  const root: TrieNode = { children: new Map(), end: false };
  const outputs: string[] = [];

  const collect = (): [string, string][] => {
    const res: [string, string][] = [];
    const walk = (node: TrieNode, path: string) => {
      const keys = [...node.children.keys()].sort();
      for (const ch of keys) {
        const child = node.children.get(ch)!;
        const p = path + ch;
        res.push([p, child.end ? 'end' : '-']);
        walk(child, p);
      }
    };
    walk(root, '');
    return res.length ? res : [['(空)', '-']];
  };

  const frame = (path: string, caption: string) => ({
    arrays: [arr(path === '' ? ['(root)'] : ['(root)', ...path.split('')], { label: '現在の経路' })],
    maps: [mapOf(collect(), { label: 'Trie ノード（キー=経路）' })],
    caption,
  });

  t.push(3, 'Trie を用意する。addWord で挿入、search は "." をワイルドカードとして全分岐を試す。', frame('', '初期状態'), {
    vars: vars(['操作数', ops.length]),
  });

  const addWord = (word: string) => {
    let node = root;
    let path = '';
    t.push(6, `addWord("${word}") を挿入する。`, frame(path, `add: ${word}`), {
      vars: vars(['op', `add ${word}`, 'active']),
    });
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false });
      node = node.children.get(ch)!;
      path += ch;
      t.push(9, `文字 '${ch}' をたどり/作成して "${path}" へ。`, frame(path, `add: ${path}`), {
        vars: vars(['word', word], ['path', path, 'active']),
      });
    }
    node.end = true;
    t.push(12, `"${word}" の終端をマーク。`, frame(path, `add 完了: ${word}`), {
      vars: vars(['word', word, 'done'], ['end', path]),
    });
  };

  const searchWord = (word: string): boolean => {
    t.push(17, `search("${word}") を探索する。"." はどの文字にも一致する。`, frame('', `search: ${word}`), {
      vars: vars(['op', `search ${word}`, 'active']),
    });

    const dfs = (node: TrieNode, i: number, path: string): boolean => {
      if (i === word.length) {
        const ok = node.end;
        t.push(20, `末尾に到達。終端フラグは ${ok}。`, frame(path, ok ? '一致' : '終端ではない'), {
          vars: vars(['path', path || '(root)'], ['isEnd', String(ok), ok ? 'done' : 'warn']),
        });
        return ok;
      }
      const ch = word[i];
      if (ch === '.') {
        const keys = [...node.children.keys()].sort();
        t.push(24, `"." なので候補 ${keys.length ? keys.join(', ') : '(なし)'} を試す。`, frame(path, `wildcard at ${i}`), {
          vars: vars(['i', i], ['char', '.', 'compare'], ['候補数', keys.length]),
        });
        for (const k of keys) {
          if (dfs(node.children.get(k)!, i + 1, path + k)) return true;
        }
        return false;
      } else {
        const next = node.children.get(ch);
        if (!next) {
          t.push(30, `文字 '${ch}' が無いのでこの経路は不一致。`, frame(path, `missing ${ch}`), {
            vars: vars(['i', i], ['char', ch, 'warn']),
          });
          return false;
        }
        t.push(33, `文字 '${ch}' が見つかった。次へ進む。`, frame(path + ch, `match ${ch}`), {
          vars: vars(['i', i], ['char', ch, 'done'], ['path', path + ch]),
        });
        return dfs(next, i + 1, path + ch);
      }
    };

    const ok = dfs(root, 0, '');
    t.push(31, `search("${word}") の結果: ${ok}。`, frame('', `結果: ${ok}`), {
      vars: vars(['word', word], ['答え', String(ok), ok ? 'done' : 'warn']),
    });
    return ok;
  };

  for (const op of ops) {
    if (op.kind === 'add') addWord(op.word);
    else outputs.push(String(searchWord(op.word)));
  }

  const ans = outputs.join(' ');
  t.push(33, `全操作完了。search 結果: ${ans || '(なし)'}。`, frame('', '完了'), {
    vars: vars(['答え', ans || '(なし)', 'done']),
  });
  return t.done(ans);
}

const CODE_TS = `type TrieNode = { children: Map<string, TrieNode>; end: boolean };

class WordDictionary {
  root: TrieNode = { children: new Map(), end: false };

  addWord(word: string): void {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, { children: new Map(), end: false });
      }
      node = node.children.get(ch)!;
    }
    node.end = true; // 単語の終端
  }

  search(word: string): boolean {
    const dfs = (node: TrieNode, i: number): boolean => {
      if (i === word.length) return node.end; // 末尾で終端か確認
      const ch = word[i];
      if (ch === ".") {
        for (const child of node.children.values()) {
          if (dfs(child, i + 1)) return true; // どれか1つでも一致
        }
        return false;
      }
      const next = node.children.get(ch);
      if (!next) return false; // 文字が無い
      return dfs(next, i + 1);
    };
    return dfs(this.root, 0);
  }
}`;

const CODE_PY = `class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class WordDictionary:
    def __init__(self):
        self.root = TrieNode()

    def addWord(self, word: str) -> None:
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.end = True  # 単語の終端

    def search(self, word: str) -> bool:
        def dfs(node, i):
            if i == len(word):
                return node.end  # 末尾で終端か確認
            ch = word[i]
            if ch == ".":
                for child in node.children.values():
                    if dfs(child, i + 1):
                        return True  # どれか1つでも一致
                return False
            if ch not in node.children:
                return False  # 文字が無い
            return dfs(node.children[ch], i + 1)

        return dfs(self.root, 0)`;

const CODE_GO = `type TrieNode struct {
	children map[byte]*TrieNode
	end      bool
}

type WordDictionary struct { root *TrieNode }

func Constructor() WordDictionary {
	return WordDictionary{root: &TrieNode{children: map[byte]*TrieNode{}}}
}

func (d *WordDictionary) AddWord(word string) {
	node := d.root
	for i := 0; i < len(word); i++ {
		ch := word[i]
		if node.children[ch] == nil {
			node.children[ch] = &TrieNode{children: map[byte]*TrieNode{}}
		}
		node = node.children[ch]
	}
	node.end = true // 単語の終端
}

func (d *WordDictionary) Search(word string) bool {
	var dfs func(*TrieNode, int) bool
	dfs = func(node *TrieNode, i int) bool {
		if i == len(word) { return node.end } // 末尾で終端か確認
		ch := word[i]
		if ch == '.' {
			for _, child := range node.children {
				if dfs(child, i+1) { return true } // どれか1つでも一致
			}
			return false
		}
		next := node.children[ch]
		if next == nil { return false } // 文字が無い
		return dfs(next, i+1)
	}
	return dfs(d.root, 0)
}`;

export const designAddSearchWords: Lesson = {
  id: 'design-add-and-search-words-data-structure',
  plate: 142,
  title: 'Design Add and Search Words Data Structure',
  pattern: 'Trie と . の探索',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'Trie に単語を追加し、検索では "." をワイルドカードとして全子ノードへ分岐しながら DFS で一致を判定する。',
  tags: ['Trie', 'DFS', '設計', '文字列'],
  problem:
    '単語の追加と検索をサポートするデータ構造を設計せよ。\n\n- addWord(word): 単語を追加する。\n- search(word): 単語が存在すれば true。word には "." を含められ、"." は任意の1文字に一致する。\n\nすべての addWord の word は英小文字。search の word は英小文字または "."。',
  inputSpec:
    '操作を1行ずつ（またはカンマ区切り）で入力する。例:\naddWord bad\naddWord dad\naddWord mad\nsearch pad\nsearch bad\nsearch .ad\nsearch b..',
  outputSpec: 'search 操作の結果を順に空白区切りで返す。例: false true true true',
  constraints: ['操作数は 1〜12', '単語長は 1〜10', 'addWord は a-z のみ', 'search は a-z と "."'],
  applicability: [
    '辞書に単語を追加しつつ、ワイルドカード付き一致検索をしたい。',
    '接頭辞を共有する Trie と DFS の組み合わせが自然。',
    '"." の位置で分岐するバックトラック探索をしたい。',
  ],
  counterexamples: [
    '"." が無いなら通常の Trie 検索（一本道）で十分。',
    '正規表現全般を扱うならより汎用なマッチングが必要。',
    '単語数が極小で検索も少なければ配列の線形探索でもよい。',
  ],
  insight:
    '通常の Trie 検索は文字ごとに1本の子へ進むだけ。"." が来たら「どの文字でもよい」ので、現在ノードの全子ノードを候補として DFS する。どれか1つでも末尾で end=true に到達すれば一致。分岐は "." の箇所だけに起きる。',
  pitfalls: [
    '"." は1文字に一致（0文字や2文字ではない）。',
    '末尾に到達しても end=false なら単語としては未登録（接頭辞だけ存在）。',
    '一致が見つかったら早期に true を返して枝刈りする。',
  ],
  complexity: { time: 'add O(L), search O(26^d * L) 最悪', space: 'O(総文字数)', note: 'L は単語長、d は "." の個数。"." が無ければ O(L)。' },
  bruteForce: {
    name: '全単語を配列に持ち毎回正規表現的に照合',
    time: 'O(N * L) / search',
    space: 'O(総文字数)',
    description: '検索ごとに全単語を確認できるが、単語数が増えると重い。Trie で共通接頭辞を共有し、"." 以外は分岐を絞れる。',
  },
  defaultInput: 'addWord bad\naddWord dad\naddWord mad\nsearch pad\nsearch bad\nsearch .ad\nsearch b..',
  presets: [
    { label: '基本', input: 'addWord bad\naddWord dad\naddWord mad\nsearch pad\nsearch bad\nsearch .ad\nsearch b..' },
    { label: '終端判定', input: 'addWord at\naddWord and\naddWord an\nsearch an\nsearch .at\nsearch an.\nsearch a.d' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'addWord bad\naddWord dad\naddWord mad\nsearch pad\nsearch bad\nsearch .ad\nsearch b..', expect: 'false true true true' },
    { label: '終端', input: 'addWord at\naddWord and\naddWord an\nsearch an\nsearch .at\nsearch an.\nsearch a.d', expect: 'true false true true' },
    { label: '不一致', input: 'addWord abc\nsearch ab\nsearch abcd\nsearch .b.\nsearch ...', expect: 'false false true true' },
  ],
  related: ['trie-prefix', 'word-ladder'],
};
