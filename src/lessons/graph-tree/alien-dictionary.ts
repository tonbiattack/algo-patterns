import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const codeTs = `function alienOrder(words: string[]): string {
  const adj = new Map<string, Set<string>>();
  const indeg = new Map<string, number>();
  for (const w of words) {
    for (const ch of w) {
      if (!adj.has(ch)) adj.set(ch, new Set());
      if (!indeg.has(ch)) indeg.set(ch, 0);
    }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i];
    const b = words[i + 1];
    if (a.length > b.length && a.startsWith(b)) return '';
    for (let j = 0; j < Math.min(a.length, b.length); j++) {
      if (a[j] !== b[j]) {
        if (!adj.get(a[j])!.has(b[j])) {
          adj.get(a[j])!.add(b[j]);
          indeg.set(b[j], indeg.get(b[j])! + 1);
        }
        break;
      }
    }
  }
  const q: string[] = [];
  for (const [ch, d] of indeg) {
    if (d === 0) q.push(ch);
  }
  q.sort();
  const order: string[] = [];
  while (q.length > 0) {
    const ch = q.shift()!;
    order.push(ch);
    for (const nxt of Array.from(adj.get(ch)!).sort()) {
      indeg.set(nxt, indeg.get(nxt)! - 1);
      if (indeg.get(nxt) === 0) { q.push(nxt); q.sort(); }
    }
  }
  if (order.length !== indeg.size) return '';
  return order.join('');
}`;

const codePython = `def alien_order(words: list[str]) -> str:
    adj: dict[str, set[str]] = {}
    indeg: dict[str, int] = {}
    for w in words:
        for ch in w:
            adj.setdefault(ch, set())
            indeg.setdefault(ch, 0)
    for i in range(len(words) - 1):
        a, b = words[i], words[i + 1]
        if len(a) > len(b) and a.startswith(b):
            return ""
        for j in range(min(len(a), len(b))):
            if a[j] != b[j]:
                if b[j] not in adj[a[j]]:
                    adj[a[j]].add(b[j])
                    indeg[b[j]] += 1
                break
    q = sorted([ch for ch, d in indeg.items() if d == 0])
    order: list[str] = []
    while q:
        ch = q.pop(0)
        order.append(ch)
        for nxt in sorted(adj[ch]):
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
                q.sort()
    if len(order) != len(indeg):
        return ""
    return "".join(order)`;

const codeGo = `func alienOrder(words []string) string {
	adj := map[byte]map[byte]bool{}
	indeg := map[byte]int{}
	for _, w := range words {
		for i := 0; i < len(w); i++ {
			ch := w[i]
			if _, ok := adj[ch]; !ok { adj[ch] = map[byte]bool{} }
			if _, ok := indeg[ch]; !ok { indeg[ch] = 0 }
		}
	}
	for i := 0; i < len(words)-1; i++ {
		a, b := words[i], words[i+1]
		if len(a) > len(b) && strings.HasPrefix(a, b) { return "" }
		m := len(a); if len(b) < m { m = len(b) }
		for j := 0; j < m; j++ {
			if a[j] != b[j] {
				if !adj[a[j]][b[j]] {
					adj[a[j]][b[j]] = true
					indeg[b[j]]++
				}
				break
			}
		}
	}
	q := []byte{}
	for ch, d := range indeg { if d == 0 { q = append(q, ch) } }
	sort.Slice(q, func(i, j int) bool { return q[i] < q[j] })
	order := []byte{}
	for len(q) > 0 {
		ch := q[0]; q = q[1:]
		order = append(order, ch)
		nexts := []byte{}
		for nxt, ok := range adj[ch] { if ok { nexts = append(nexts, nxt) } }
		sort.Slice(nexts, func(i, j int) bool { return nexts[i] < nexts[j] })
		for _, nxt := range nexts {
			indeg[nxt]--
			if indeg[nxt] == 0 { q = append(q, nxt); sort.Slice(q, func(i, j int) bool { return q[i] < q[j] }) }
		}
	}
	if len(order) != len(indeg) { return "" }
	return string(order)
}`;

function parse(raw: string): string[] {
  const text = raw.trim();
  if (text === '') {
    throw new InputError('単語を空白区切りで1行に入力してください（例: wrt wrf er ett rftt）。');
  }
  const words = text.split(/\s+/).map((w) => parseText(w, { name: '単語', min: 1, max: 20, allowSpace: false }));
  if (words.length < 1) {
    throw new InputError('単語を1つ以上入力してください。');
  }
  if (words.length > 10) {
    throw new InputError('可視化のため単語は10個以下にしてください。');
  }
  for (const w of words) {
    if (!/^[a-z]+$/.test(w)) {
      throw new InputError(`「${w}」は英小文字のみで入力してください。`);
    }
  }
  return words;
}

function run(raw: string): Trace {
  const words = parse(raw);
  const t = new TraceBuilder();

  const adj = new Map<string, Set<string>>();
  const indeg = new Map<string, number>();
  for (const w of words) {
    for (const ch of w) {
      if (!adj.has(ch)) adj.set(ch, new Set());
      if (!indeg.has(ch)) indeg.set(ch, 0);
    }
  }
  const chars = Array.from(indeg.keys()).sort();

  const frame = (current: string | null, order: string[], q: string[]) => {
    const nodes = chars.map((ch) => ({
      id: ch,
      label: ch,
      tone:
        ch === current
          ? ('active' as const)
          : order.includes(ch)
          ? ('done' as const)
          : q.includes(ch)
          ? ('compare' as const)
          : ('muted' as const),
      badge: String(indeg.get(ch) ?? 0),
    }));
    const edges: { from: string; to: string; directed: boolean; tone?: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[] = [];
    for (const [from, tos] of adj) {
      for (const to of tos) {
        edges.push({ from, to, directed: true, tone: order.includes(from) ? 'done' : 'muted' });
      }
    }
    return {
      graph: buildGraph(nodes, edges, { label: '文字の順序グラフ（badge=入次数）', layout: 'circle', directed: true, width: 420, height: 280 }),
      lists: [queue(q.slice(), { label: 'キュー（入次数0）', headLabel: '先頭' })],
      arrays: [arr(words, { label: '辞書順の単語列' })],
    };
  };

  t.push(4, '単語に登場する全文字をグラフの頂点として登録する。', frame(null, [], []), {
    vars: vars(['単語数', words.length], ['文字種類', chars.join('')]),
  });

  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i];
    const b = words[i + 1];
    t.push(11, `隣り合う単語 "${a}" と "${b}" を比べて、最初に異なる文字から順序を決める。`, frame(null, [], []), {
      vars: vars(['比較', `"${a}" vs "${b}"`, 'active']),
    });
    if (a.length > b.length && a.startsWith(b)) {
      t.push(13, `"${a}" は "${b}" を接頭辞として含むのに先に並んでいる。これは矛盾なので不可能。`, frame(null, [], []), {
        vars: vars(['結果', '不可能', 'warn']),
      });
      return t.done('');
    }
    let found = false;
    for (let j = 0; j < Math.min(a.length, b.length); j++) {
      if (a[j] !== b[j]) {
        const from = a[j];
        const to = b[j];
        const existed = adj.get(from)!.has(to);
        if (!existed) {
          adj.get(from)!.add(to);
          indeg.set(to, (indeg.get(to) ?? 0) + 1);
        }
        t.push(17, existed ? `差分 '${from}' -> '${to}' は既に分かっている。` : `最初の差分から '${from}' が '${to}' より先だと分かる。辺 ${from}->${to} を追加する。`, frame(null, [], []), {
          vars: vars(['from', from, existed ? 'muted' : 'active'], ['to', to, existed ? 'muted' : 'active'], ['辺', `${from}->${to}`]),
        });
        found = true;
        break;
      }
    }
    if (!found) {
      t.push(20, `差分は見つからなかった（接頭辞関係だが長さは問題なし）。この組からは順序制約は増えない。`, frame(null, [], []), {
        vars: vars(['比較', `"${a}" vs "${b}"`, 'muted']),
      });
    }
  }

  const q: string[] = [];
  for (const [ch, d] of indeg) {
    if (d === 0) q.push(ch);
  }
  q.sort();
  t.push(26, `入次数 0 の文字をキューに入れる（辞書順で安定化）。`, frame(null, [], q), {
    vars: vars(['キュー', q.join('') || '(空)', 'active']),
  });

  const order: string[] = [];
  let guard = 0;
  while (q.length > 0 && guard++ < 30) {
    const ch = q.shift() as string;
    order.push(ch);
    t.push(31, `キューから '${ch}' を取り出して順序に確定する。`, frame(ch, order, q), {
      vars: vars(['確定', ch, 'active'], ['order', order.join('')]),
    });
    const nexts = Array.from(adj.get(ch) ?? []).sort();
    for (const nxt of nexts) {
      indeg.set(nxt, (indeg.get(nxt) ?? 0) - 1);
      if (indeg.get(nxt) === 0) {
        q.push(nxt);
        q.sort();
        t.push(35, `辺 ${ch}->${nxt} を外すと ${nxt} の入次数が 0 になった。キューに追加。`, frame(ch, order, q), {
          vars: vars(['辺', `${ch}->${nxt}`], ['nxt', nxt, 'done'], ['q', q.join('')]),
        });
      } else {
        t.push(34, `辺 ${ch}->${nxt} を外す。${nxt} の入次数はまだ ${indeg.get(nxt)}。`, frame(ch, order, q), {
          vars: vars(['辺', `${ch}->${nxt}`], ['nxt', nxt, 'muted'], ['入次数', String(indeg.get(nxt))]),
        });
      }
    }
  }

  if (order.length !== chars.length) {
    t.push(38, `確定できた文字は ${order.length}/${chars.length}。閉路があり順序を決められないので空文字列を返す。`, frame(null, order, q), {
      vars: vars(['order', order.join('') || '(空)'], ['答え', '""(不可能)', 'warn']),
    });
    return t.done('');
  }

  const ans = order.join('');
  t.push(39, `全文字を確定できた。辞書順は "${ans}"。`, frame(null, order, q), {
    vars: vars(['答え', ans, 'done']),
  });
  return t.done(ans);
}

export const alienDictionary: Lesson = {
  id: 'alien-dictionary',
  plate: 176,
  title: 'Alien Dictionary',
  pattern: 'トポロジカルソート（文字グラフ）',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: '辞書順に並んだ単語列から隣接単語の最初の差分を辺にして文字の順序グラフを作り、トポロジカルソートで復元する。',
  tags: ['グラフ', 'トポロジカルソート', 'BFS', '文字列'],
  problem:
    '異星語の辞書順にソートされた単語のリスト words が与えられる。この言語で使われる文字の順序を表す文字列を返せ。\n\n順序が一意に決まらない場合は有効な答えのどれか1つでよい。不可能な場合（矛盾や、接頭辞が後ろに来る不正な並び）は空文字列を返せ。',
  inputSpec:
    '1行に単語を空白区切りで入力する（例: wrt wrf er ett rftt）。各単語は英小文字。',
  outputSpec: '文字の順序を表す文字列。不可能なら空文字列（空）。',
  constraints: [
    '1 <= words.length <= 10（可視化のため）',
    '1 <= words[i].length <= 20',
    'words[i] は英小文字のみ',
  ],
  applicability: [
    '要素どうしの大小関係が順序付きリストから間接的に与えられる。',
    '大小関係を有向グラフにして、トポロジカル順序として全体順を復元したい。',
    '矛盾（閉路）や不正な入力（接頭辞の逆転）を検出したい。',
  ],
  counterexamples: [
    '順序制約が数値として直接与えられるなら、文字差分の抽出は不要で普通のトポロジカルソートになる。',
    '全ての単語が同じで差分が一切取れない場合、順序は決まらない（どの並びでもよい/情報不足）。',
    '閉路がある場合は有効な順序は存在しない。',
  ],
  insight:
    '辞書順で隣り合う2単語は、最初に異なる位置の文字が "前の単語の文字 -> 後ろの単語の文字" という順序制約になる。それ以降の文字は比較に関与しない。全ての制約を辺にしたグラフをトポロジカルソートできれば順序が求まり、できなければ閉路（矛盾）がある。また "ab" が "abc" より後ろに来るのは辞書順として不正なので空を返す。',
  pitfalls: [
    '最初の差分だけで break する。2文字目以降の差分は辞書順の根拠にならない。',
    '前の単語が後ろの単語の接頭辞かつ長い場合（["abc","ab"]）は不正。必ず検出する。',
    '同じ辺を重複追加すると入次数がずれる。既にある辺は無視する。',
    'トポロジカルソート後に確定文字数が全種類に満たないと閉路がある。',
  ],
  complexity: { time: 'O(C)', space: 'O(1)〜O(U+E)', note: 'C は全文字数の合計、U は文字種類数（最大26）、E は制約辺数。' },
  bruteForce: {
    name: '文字の全順列を試して矛盾がないものを探す',
    time: 'O(U! * C)',
    space: 'O(U)',
    description: '文字種類 U の順列を総当たりして各隣接単語ペアを検証できるが、U が増えると爆発する。',
  },
  defaultInput: 'wrt wrf er ett rftt',
  presets: [
    { label: '基本', input: 'wrt wrf er ett rftt' },
    { label: '2単語', input: 'z x' },
    { label: '不可能（閉路）', input: 'z x z' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本', input: 'wrt wrf er ett rftt', expect: 'wertf' },
    { label: '2単語', input: 'z x', expect: 'zx' },
    { label: '閉路で不可能', input: 'z x z', expect: '' },
    { label: '接頭辞で不可能', input: 'abc ab', expect: '' },
  ],
  related: ['topological-sort', 'word-ladder'],
};
