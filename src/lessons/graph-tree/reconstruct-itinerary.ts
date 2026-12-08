import type { Lesson } from '../../engine/lesson';
import { buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const codeTs = `function findItinerary(tickets: [string, string][]): string[] {
  const graph = new Map<string, string[]>();
  for (const [from, to] of tickets) {
    if (!graph.has(from)) graph.set(from, []);
    graph.get(from)!.push(to);
  }
  for (const [from, tos] of graph) {
    tos.sort((a, b) => (a < b ? 1 : -1)); // 逆順にして pop で辞書順最小
  }
  const route: string[] = [];
  const stack: string[] = ['JFK'];
  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const tos = graph.get(cur);
    if (tos && tos.length > 0) {
      stack.push(tos.pop()!);
    } else {
      route.push(stack.pop()!);
    }
  }
  return route.reverse();
}`;

const codePython = `def find_itinerary(tickets: list[list[str]]) -> list[str]:
    graph: dict[str, list[str]] = {}
    for src, dst in tickets:
        graph.setdefault(src, []).append(dst)
    for src in graph:
        graph[src].sort(reverse=True)  # 逆順にして pop で辞書順最小
    route: list[str] = []
    stack = ["JFK"]
    while stack:
        cur = stack[-1]
        tos = graph.get(cur)
        if tos:
            stack.append(tos.pop())
        else:
            route.append(stack.pop())
    return list(reversed(route))`;

const codeGo = `func findItinerary(tickets [][]string) []string {
	graph := map[string][]string{}
	for _, t := range tickets {
		graph[t[0]] = append(graph[t[0]], t[1])
	}
	for k := range graph {
		sort.Sort(sort.Reverse(sort.StringSlice(graph[k])))
	}
	route := []string{}
	stack := []string{"JFK"}
	for len(stack) > 0 {
		cur := stack[len(stack)-1]
		tos := graph[cur]
		if len(tos) > 0 {
			next := tos[len(tos)-1]
			graph[cur] = tos[:len(tos)-1]
			stack = append(stack, next)
		} else {
			route = append(route, cur)
			stack = stack[:len(stack)-1]
		}
	}
	for i, j := 0, len(route)-1; i < j; i, j = i+1, j-1 {
		route[i], route[j] = route[j], route[i]
	}
	return route
}`;

function parse(raw: string): { start: string; tickets: [string, string][] } {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) {
    throw new InputError('1行目に出発地 JFK、2行目以降に航空券 from,to を1行ずつ入力してください（例: JFK,SFO）。');
  }

  let start = 'JFK';
  let ticketLines = lines;
  if (lines.length === 1) {
    if (/^[A-Z]{3}$/.test(lines[0])) {
      throw new InputError('航空券がありません。2行目以降に from,to を1行ずつ入力してください（例: JFK,SFO）。');
    }
    ticketLines = lines;
  } else if (/^[A-Z]{3}$/.test(lines[0]) && !lines[0].includes(',')) {
    const second = lines[1];
    if (/^[A-Z]{3}[,\s]+[A-Z]{3}$/.test(second)) {
      start = lines[0];
      ticketLines = lines.slice(1);
    } else {
      ticketLines = lines;
    }
  }

  const tickets: [string, string][] = [];
  for (const line of ticketLines) {
    const m = line.match(/^([A-Z]{3})\s*[,\s]\s*([A-Z]{3})$/);
    if (!m) {
      throw new InputError(`「${line}」を航空券として読めません。from,to の形式で3文字コードを指定してください（例: JFK,MUC）。`);
    }
    if (m[1] === m[2]) {
      throw new InputError(`「${line}」は同じ空港への航空券です。from と to は異なる空港にしてください。`);
    }
    tickets.push([m[1], m[2]]);
  }
  if (tickets.length === 0) {
    throw new InputError('航空券が1枚以上必要です。');
  }
  if (tickets.length > 8) {
    throw new InputError('可視化のため航空券は8枚以下にしてください。');
  }
  if (start !== 'JFK') {
    throw new InputError('出発地は JFK にしてください（NeetCode の前提）。');
  }
  return { start, tickets };
}

function run(raw: string): Trace {
  const { start, tickets } = parse(raw);
  const t = new TraceBuilder();

  const graph = new Map<string, string[]>();
  const nodesSet = new Set<string>();
  nodesSet.add(start);
  for (const [from, to] of tickets) {
    nodesSet.add(from);
    nodesSet.add(to);
    if (!graph.has(from)) graph.set(from, []);
    graph.get(from)!.push(to);
  }
  for (const [, tos] of graph) {
    tos.sort((a, b) => (a < b ? 1 : -1));
  }

  const nodes = Array.from(nodesSet).sort();
  const edges = tickets.map(([from, to]) => ({ from, to, directed: true }));

  const frame = (current: string | null, stack: string[], route: string[], caption: string) => {
    const graphNodes = nodes.map((id) => ({
      id,
      label: id,
      tone:
        id === current
          ? ('active' as const)
          : stack.includes(id)
          ? ('compare' as const)
          : route.includes(id)
          ? ('done' as const)
          : ('muted' as const),
    }));
    return {
      graph: buildGraph(graphNodes, edges, {
        label: '航空券グラフ',
        layout: 'circle',
        directed: true,
        width: 420,
        height: 280,
      }),
      lists: [
        { kind: 'list' as const, style: 'stack' as const, label: 'スタック', items: stack.slice(), headLabel: 'top' },
        { kind: 'list' as const, style: 'queue' as const, label: '確定した経路（逆順で溜まる）', items: route.slice(), headLabel: '先頭' },
      ],
      caption,
    };
  };

  t.push(2, '航空券から隣接リスト graph を作る。', frame(null, [], [], 'グラフ構築'), {
    vars: vars(['出発地', start], ['航空券数', tickets.length]),
  });
  t.push(4, '各航空券の from に to を追加して有向辺を記録する。', frame(null, [], [], '辺を登録'), {
    vars: vars(['ノード数', nodes.length]),
  });
  t.push(8, '各出発地の行き先を辞書順の逆に並べる（末尾 pop で辞書順最小を取る）。', frame(null, [], [], '逆順ソート'), {
    vars: vars(['準備', 'reverse sort']),
  });
  t.push(10, '結果用の route を空で用意する。', frame(null, [], [], 'route 初期化'), {
    vars: vars(['route', '(空)']),
  });
  t.push(11, `スタックに出発地 ${start} を積む。`, frame(start, [start], [], 'スタック初期化'), {
    vars: vars(['stack', start, 'active']),
  });

  const stack: string[] = [start];
  const route: string[] = [];
  let guard = 0;
  while (stack.length > 0 && guard++ < 60) {
    const cur = stack[stack.length - 1];
    const tos = graph.get(cur);
    t.push(13, `スタック top の ${cur} を見る。`, frame(cur, stack, route, 'top を確認'), {
      vars: vars(['cur', cur, 'active'], ['stack', stack.join(' → ')], ['route(逆)', route.join(' ') || '(空)']),
    });
    if (tos && tos.length > 0) {
      const next = tos[tos.length - 1];
      t.push(15, `${cur} には未使用チケットがある。辞書順最小の行き先 ${next} を選ぶ。`, frame(cur, stack, route, '次の行き先'), {
        vars: vars(['cur', cur], ['next', next, 'active']),
      });
      tos.pop();
      stack.push(next);
      t.push(16, `${next} をスタックに積んで前進する。`, frame(next, stack, route, '前進'), {
        vars: vars(['stack', stack.join(' → '), 'active']),
      });
    } else {
      const done = stack.pop() as string;
      route.push(done);
      t.push(18, `${cur} から出る未使用チケットがない。${cur} を route に確定して戻る。`, frame(stack[stack.length - 1] ?? null, stack, route, '後退して確定'), {
        vars: vars(['確定', done, 'done'], ['route(逆)', route.join(' ')]),
      });
    }
  }

  const answer = route.slice().reverse();
  t.push(21, `スタックが空。route を反転して旅程を得る: ${answer.join(' ')}`, frame(null, [], route, '反転して完成'), {
    vars: vars(['答え', answer.join(' '), 'done']),
  });

  return t.done(answer.join(' '));
}

export const reconstructItinerary: Lesson = {
  id: 'reconstruct-itinerary',
  plate: 174,
  title: 'Reconstruct Itinerary',
  pattern: 'Hierholzer（オイラー路）+ DFS',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: 'JFK 発の航空券をすべて1回ずつ使う旅程を、辞書順最小になるよう Hierholzer のアルゴリズムで復元する。',
  tags: ['グラフ', 'DFS', 'オイラー路', 'バックトラック'],
  problem:
    '航空券の一覧 tickets（[from, to]）が与えられる。必ず "JFK" から出発し、すべての航空券をちょうど1回ずつ使う旅程を返せ。\n\n答えが複数ある場合は、辞書順（アルファベット順）で最も小さい旅程を返すこと。入力は必ず有効な旅程が存在する。',
  inputSpec:
    '1行目に出発地 JFK。2行目以降に航空券を 1 行ずつ "from,to" 形式で入力する（例: JFK,SFO）。',
  outputSpec: '訪れる空港を出発地から順に空白区切りで返す（例: JFK MUC LHR）。',
  constraints: [
    '1 <= tickets.length <= 8（可視化のため）',
    'tickets[i] は [from, to] の2要素',
    'from, to は3文字の大文字英字',
    '有効な旅程が必ず存在する',
  ],
  applicability: [
    'すべての辺をちょうど1回ずつ通る経路（オイラー路）を求めたい。',
    '複数の答えがあるとき辞書順最小などの規則で1つに決めたい。',
    'グラフが有向で、行き止まりを後ろから確定させる Hierholzer が使える。',
  ],
  counterexamples: [
    '頂点を1回ずつ訪ねる問題（ハミルトン路）とは異なり、この問題は「辺を1回ずつ」使う。',
    '最短経路や最小コストを求める問題ではなく、全チケット使用と辞書順が条件。',
    '有効な旅程が存在しない一般ケースでは、存在判定が別途必要になる（本問題は存在が保証される）。',
  ],
  insight:
    '各空港から出る行き先を辞書順の逆順に並べておき、スタックで DFS する。行き先が残っていれば進み（pop で辞書順最小を選ぶ）、無くなったらその空港を route に積んで戻る。行き止まりから確定していくと、最後に route を反転したものが全辺を1回ずつ使う辞書順最小の旅程になる（Hierholzer のアルゴリズム）。',
  pitfalls: [
    '単純な DFS で先に選んだ辺が後で詰むことがある。行き止まりを後ろから確定する Hierholzer を使う。',
    '辞書順最小にするには、隣接リストを「辞書順の逆」にソートして末尾から pop する（先頭 pop は O(n)）。',
    'route には後ろから積まれるので、最後に反転を忘れると逆順になる。',
  ],
  complexity: { time: 'O(E log E)', space: 'O(E)', note: 'E は航空券数。各空港の行き先ソートが支配的。' },
  bruteForce: {
    name: 'バックトラックで全順列を試す',
    time: 'O(E! )',
    space: 'O(E)',
    description: '使えるチケットの並べ方を全探索して辞書順最小を選ぶが、辺数で爆発する。',
  },
  defaultInput: 'JFK\nJFK,MUC\nMUC,LHR\nLHR,SFO\nSFO,SJC',
  presets: [
    { label: '基本', input: 'JFK\nJFK,MUC\nMUC,LHR\nLHR,SFO\nSFO,SJC' },
    { label: '分岐（辞書順）', input: 'JFK\nJFK,SFO\nJFK,ATL\nSFO,ATL\nATL,JFK\nATL,SFO' },
    { label: '一直線', input: 'JFK\nJFK,KUL\nKUL,NRT' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本', input: 'JFK\nJFK,MUC\nMUC,LHR\nLHR,SFO\nSFO,SJC', expect: 'JFK MUC LHR SFO SJC' },
    { label: '辞書順で選ぶ', input: 'JFK\nJFK,SFO\nJFK,ATL\nSFO,ATL\nATL,JFK\nATL,SFO', expect: 'JFK ATL JFK SFO ATL SFO' },
    { label: '一直線', input: 'JFK\nJFK,KUL\nKUL,NRT', expect: 'JFK KUL NRT' },
  ],
  related: ['topological-sort', 'clone-graph'],
};
