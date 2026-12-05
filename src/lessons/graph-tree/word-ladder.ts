import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Input {
  begin: string;
  end: string;
  words: string[];
}

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 3) {
    throw new InputError('入力は「begin | end | 単語リスト」の形式です（例: hit | cog | hot,dot,dog,lot,log,cog）。');
  }
  const begin = parseText(parts[0], { min: 1, max: 6, name: 'begin' });
  const end = parseText(parts[1], { min: 1, max: 6, name: 'end' });
  if (begin.length !== end.length) throw new InputError('begin と end は同じ長さにしてください。');
  if (!/^[a-z]+$/.test(begin) || !/^[a-z]+$/.test(end)) {
    throw new InputError('begin と end は小文字アルファベットにしてください。');
  }
  const words = parts[2] === '' ? [] : parts[2].split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  if (words.length > 12) throw new InputError('単語リストは 12 個以下にしてください。');
  for (const w of words) {
    if (!/^[a-z]+$/.test(w)) throw new InputError(`「${w}」は小文字アルファベットではありません。`);
    if (w.length !== begin.length) throw new InputError(`「${w}」は begin と同じ長さ（${begin.length} 文字）にしてください。`);
  }
  const uniq = Array.from(new Set(words));
  return { begin, end, words: uniq };
}

function diff1(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) d++;
    if (d > 1) return false;
  }
  return d === 1;
}

function run(raw: string): Trace {
  const { begin, end, words } = parse(raw);
  const t = new TraceBuilder();
  const all = Array.from(new Set([begin, ...words]));
  const index = new Map(all.map((w, i) => [w, i]));
  const adj: number[][] = Array.from({ length: all.length }, () => []);
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      if (diff1(all[i], all[j])) {
        adj[i].push(j);
        adj[j].push(i);
      }
    }
  }
  for (const a of adj) a.sort((x, y) => x - y);

  const dist = Array(all.length).fill(-1) as number[];
  const parent = Array(all.length).fill(-1) as number[];
  const inQ = new Set<number>();
  const qArr: number[] = [];

  const frame = (current: number | null, highlight: number | null) => {
    const nodes = all.map((w, i) => ({
      id: String(i),
      label: w,
      tone: (i === current ? 'active' : i === highlight ? 'compare' : dist[i] >= 0 ? 'done' : 'muted') as Tone,
      badge: dist[i] >= 0 ? String(dist[i]) : '?',
    }));
    const edges: { from: string; to: string; tone: Tone }[] = [];
    for (let i = 0; i < all.length; i++) {
      for (const j of adj[i]) {
        if (j > i) edges.push({ from: String(i), to: String(j), tone: (parent[j] === i || parent[i] === j) && dist[j] >= 0 && dist[i] >= 0 ? 'done' : 'muted' });
      }
    }
    return {
      graph: buildGraph(nodes, edges, { label: '1 文字違いで辺を張ったグラフ', layout: 'circle', width: 460, height: 300 }),
      arrays: [arr(dist.map((d) => (d === -1 ? '-' : d)), { label: '距離（変形回数）', subLabels: all.slice() })],
      lists: [queue(qArr.map((i) => all[i]), { label: 'キュー', headLabel: '先頭' })],
    };
  };

  t.push(4, '1 文字だけ違う単語同士を辺でつなぐ。最短変形はこの無向グラフの最短路。', frame(null, null), {
    vars: vars(['begin', begin], ['end', end], ['単語数', all.length]),
  });

  if (!index.has(end)) {
    t.push(8, `end「${end}」が単語リストに無いので到達不能。0 を返す。`, frame(null, null), {
      vars: vars(['答え', 0, 'warn']),
    });
    return t.done('0');
  }

  const start = index.get(begin)!;
  dist[start] = 0;
  qArr.push(start);
  inQ.add(start);
  t.push(10, `begin「${begin}」を距離 0 でキューに入れる。`, frame(start, null), {
    vars: vars(['begin', begin, 'active']),
  });

  const endIdx = index.get(end)!;
  let found = false;

  while (qArr.length > 0) {
    const cur = qArr.shift() as number;
    inQ.delete(cur);
    t.push(14, `キューから「${all[cur]}」を取り出す（距離 ${dist[cur]}）。`, frame(cur, null), {
      vars: vars(['cur', all[cur], 'active'], ['dist', dist[cur]]),
    });
    if (cur === endIdx) {
      found = true;
      t.push(16, `end「${all[cur]}」に到達した。最短変形回数は ${dist[cur]}。`, frame(cur, null), {
        vars: vars(['答え', dist[cur], 'done']),
      });
      break;
    }
    for (const next of adj[cur]) {
      if (dist[next] === -1) {
        dist[next] = dist[cur] + 1;
        parent[next] = cur;
        qArr.push(next);
        inQ.add(next);
        t.push(20, `「${all[next]}」は未訪問。距離 ${dist[next]} でキューに追加。`, frame(cur, next), {
          vars: vars(['next', all[next], 'done'], ['dist[next]', dist[next], 'done']),
        });
      }
    }
  }

  if (!found) {
    t.push(20, `end「${end}」には到達できなかった。0 を返す。`, frame(null, null), {
      vars: vars(['答え', 0, 'warn']),
    });
    return t.done('0');
  }

  // reconstruct path length as "number of words in transformation" = dist + 1
  const steps = dist[endIdx];
  const ans = String(steps + 1); // number of words including begin
  t.push(20, `変形回数は ${steps}、単語数（begin を含む）は ${ans}。`, frame(endIdx, null), {
    vars: vars(['変形回数', steps], ['単語数', ans, 'done']),
  });
  return t.done(ans);
}

const CODE_TS = `function ladderLength(begin: string, end: string, wordList: string[]): number {
  const words = new Set(wordList);
  if (!words.has(end)) return 0;
  const q: [string, number][] = [[begin, 1]]; // [word, length]

  while (q.length > 0) {
    const [cur, len] = q.shift()!;
    if (cur === end) return len;
    for (let i = 0; i < cur.length; i++) {
      for (let c = 97; c <= 122; c++) {
        const next = cur.slice(0, i) + String.fromCharCode(c) + cur.slice(i + 1);
        if (words.has(next)) {
          words.delete(next); // 訪問済みにする
          q.push([next, len + 1]);
        }
      }
    }
  }
  return 0;
}`;

const CODE_PY = `from collections import deque

def ladder_length(begin, end, word_list):
    words = set(word_list)
    if end not in words:
        return 0
    q = deque([(begin, 1)])  # (word, length)

    while q:
        cur, length = q.popleft()
        if cur == end:
            return length
        for i in range(len(cur)):
            for c in "abcdefghijklmnopqrstuvwxyz":
                nxt = cur[:i] + c + cur[i + 1:]
                if nxt in words:
                    words.remove(nxt)  # 訪問済みにする
                    q.append((nxt, length + 1))
    return 0`;

const CODE_GO = `func ladderLength(begin string, end string, wordList []string) int {
	words := map[string]bool{}
	for _, w := range wordList {
		words[w] = true
	}
	if !words[end] {
		return 0
	}
	type item struct {
		word string
		len  int
	}
	q := []item{{begin, 1}}

	for len(q) > 0 {
		cur := q[0]
		q = q[1:]
		if cur.word == end {
			return cur.len
		}
		for i := 0; i < len(cur.word); i++ {
			for c := 'a'; c <= 'z'; c++ {
				next := cur.word[:i] + string(c) + cur.word[i+1:]
				if words[next] {
					delete(words, next) // 訪問済みにする
					q = append(q, item{next, cur.len + 1})
				}
			}
		}
	}
	return 0
}`;

export const wordLadder: Lesson = {
  id: 'word-ladder',
  plate: 76,
  title: '単語のしりとり最短変形',
  pattern: '単語ラダー — BFS',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '1 文字だけ変えられる単語同士をグラフとみなし、BFS で最短の変形手数を求める。',
  tags: ['BFS', 'グラフ', '最短路', '文字列'],
  problem:
    'begin の単語を 1 文字ずつ変えて end にしたい。変形の途中で現れる単語は辞書（wordList）に含まれていなければならない。\n\nbegin, end, wordList が与えられる。begin を含む変形列の最短の単語数を返せ。到達できなければ 0 を返せ。',
  inputSpec:
    '「begin | end | 単語リスト」の形式。単語リストはカンマ区切り。例: hit | cog | hot,dot,dog,lot,log,cog',
  outputSpec: '最短変形列の単語数（begin を含む）。到達不能なら 0。',
  constraints: ['1 ≤ 単語の長さ ≤ 6', '単語は小文字アルファベット', '単語リストは 12 個以下（図のため）', 'begin と end は同じ長さ'],
  applicability: [
    '状態を「1 手で変えられる隣接」で結んだ暗黙のグラフの最短路。',
    '辺のコストがすべて 1 なので BFS が最短を保証する。',
    '到達可能性だけでなく最短手数が必要。',
  ],
  counterexamples: [
    'end が辞書に無い場合は 0（この問題の定義）。',
    '1 手で複数文字を変えられる、またはコストが異なるなら BFS の前提が崩れる。',
    '辞書が非常に大きい場合は隣接を全列挙せず、文字を 1 つ置換して辞書引きする実装が必要（コードはその形）。',
  ],
  insight:
    '「1 文字違い」を辺とみなすと、各単語がノードの無向グラフになる。辺の重みが等しい最短路は BFS で最初に到達した距離がそのまま最短になる。訪問済みを辞書から消すと再訪を防げる。',
  pitfalls: [
    'end が wordList に無いケースを先に弾く。',
    '訪問済みを戻さない（最短路 BFS では一度訪問した距離が最短）。',
    '戻り値が「変形回数」か「単語数」かを取り違えない（この教材は単語数）。',
  ],
  complexity: { time: 'O(M^2 * L)', space: 'O(M * L)', note: 'M は単語数、L は単語長。文字置換で隣接を生成する実装なら O(M * L * 26)。' },
  bruteForce: {
    name: '全変形列を DFS で探索',
    time: '指数時間',
    space: 'O(M)',
    description: 'すべての経路を辿ると同じ状態を何度も訪れて爆発する。BFS なら最短距離で一度だけ確定できる。',
  },
  defaultInput: 'hit | cog | hot,dot,dog,lot,log,cog',
  presets: [
    { label: '基本', input: 'hit | cog | hot,dot,dog,lot,log,cog' },
    { label: '到達不能', input: 'hit | cog | hot,dot,dog,lot,log' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'hit | cog | hot,dot,dog,lot,log,cog', expect: '5' },
    { label: '到達不能', input: 'hit | cog | hot,dot,dog,lot,log', expect: '0' },
    { label: '1 手', input: 'hot | dot | dot', expect: '2' },
    { label: '同じ単語', input: 'same | same | same', expect: '1' },
  ],
  related: ['shortest-path-bfs', 'connected-components'],
};



