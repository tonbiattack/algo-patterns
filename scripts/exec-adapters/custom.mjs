/**
 * 単一関数呼び出しでは検証できない教材の専用アダプタ。
 *
 * `kind: 'custom'` は verify-exec.mjs が `run(raw, lang, workDir)` を呼び、
 * 戻り値を `expect(raw)` と比べる。
 */
import { runPyDriver, runTsDriver } from '../exec-custom.mjs';

const json = (value) => JSON.stringify(value);
const py = (value) => JSON.stringify(value).replace(/\bnull\b/g, 'None').replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False');

function splitNumbers(text) {
  return text
    .split(/[\s,]+/)
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map(Number);
}

function sortedObject(value) {
  if (Array.isArray(value)) return value.map(sortedObject);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortedObject(value[key])]));
  }
  return value;
}

const linkedListCycle = {
  id: 'linked-list-cycle',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const [left, right] = raw.split('|').map((part) => part.trim());
    const vals = splitNumbers(left);
    const pos = Number(right);
    if (lang === 'ts') {
      return runTsDriver(
        source,
        `const __vals = ${json(vals)};
const __pos = ${pos};
const __nodes = __vals.map((v) => ({ val: v, next: null }));
for (let i = 0; i < __nodes.length - 1; i += 1) __nodes[i].next = __nodes[i + 1];
if (__pos >= 0) __nodes[__nodes.length - 1].next = __nodes[__pos];
return hasCycle(__nodes.length === 0 ? null : __nodes[0]);`,
        workDir,
      );
    }
    return runPyDriver(
        source,
      `__vals = ${py(vals)}
__pos = ${pos}
__nodes = [ListNode(v) for v in __vals]
for __i in range(len(__nodes) - 1):
    __nodes[__i].next = __nodes[__i + 1]
if __pos >= 0:
    __nodes[-1].next = __nodes[__pos]
__result = has_cycle(__nodes[0] if __nodes else None)`,
      workDir,
    );
  },
  expect(raw) {
    const [left, right] = raw.split('|').map((part) => part.trim());
    const vals = splitNumbers(left);
    const pos = Number(right);
    if (pos < 0 || vals.length === 0) return false;
    return true;
  },
};

const copyRandomPointer = {
  id: 'copy-list-with-random-pointer',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const [left, right] = raw.split('|').map((part) => part.trim());
    const vals = splitNumbers(left);
    const randoms = splitNumbers(right);
    if (lang === 'ts') {
      return runTsDriver(
        source,
        `const __vals = ${json(vals)};
const __randoms = ${json(randoms)};
const __nodes = __vals.map((v) => ({ val: v, next: null, random: null }));
for (let i = 0; i < __nodes.length - 1; i += 1) __nodes[i].next = __nodes[i + 1];
__randoms.forEach((r, i) => { __nodes[i].random = r >= 0 ? __nodes[r] : null; });
const __copy = copyRandomList(__nodes[0] ?? null);
const __index = new Map();
let __k = 0;
for (let cur = __copy; cur; cur = cur.next) __index.set(cur, __k++);
const __out = [];
for (let cur = __copy; cur; cur = cur.next) __out.push([cur.val, cur.random ? __index.get(cur.random) : null]);
return __out;`,
        workDir,
      );
    }
    return runPyDriver(
        source,
      `__vals = ${py(vals)}
__randoms = ${py(randoms)}
__nodes = [Node(v) for v in __vals]
for __i in range(len(__nodes) - 1):
    __nodes[__i].next = __nodes[__i + 1]
for __i, __r in enumerate(__randoms):
    __nodes[__i].random = __nodes[__r] if __r >= 0 else None
__copy = copy_random_list(__nodes[0] if __nodes else None)
__index = {}
__cur = __copy
while __cur:
    __index[id(__cur)] = len(__index)
    __cur = __cur.next
__out = []
__cur = __copy
while __cur:
    __out.append([__cur.val, __index[id(__cur.random)] if __cur.random else None])
    __cur = __cur.next
__result = __out`,
      workDir,
    );
  },
  expect(raw) {
    const [left, right] = raw.split('|').map((part) => part.trim());
    const randoms = splitNumbers(right);
    return splitNumbers(left).map((val, i) => [val, randoms[i] >= 0 ? randoms[i] : null]);
  },
  normalize(value) {
    return value;
  },
};

const serializeDeserialize = {
  id: 'serialize-deserialize-tree',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const tokens = raw.split(',').map((token) => (token.trim() === 'null' ? null : Number(token)));
    if (lang === 'ts') {
      return runTsDriver(source, `const __items = ${json(tokens)};\nreturn solve(__items);`, workDir);
    }
    return runPyDriver(source, `__items = ${py(tokens)}\n__result = solve(__items)`, workDir);
  },
  expect(raw) {
    const tokens = raw.split(',').map((token) => token.trim());
    while (tokens.length > 0 && tokens[tokens.length - 1] === 'null') tokens.pop();
    return tokens.join(' ');
  },
  normalize(value) {
    const parts = String(value).split(' ').filter(Boolean);
    while (parts.length > 0 && parts[parts.length - 1] === 'null') parts.pop();
    return parts.join(' ');
  },
};

const encodeDecode = {
  id: 'encode-and-decode-strings',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const strs = JSON.parse(raw);
    if (lang === 'ts') {
      return runTsDriver(
        source,
        `const __strs = ${json(strs)};
const __encoded = encode(__strs);
return { encoded: __encoded, decoded: decode(__encoded) };`,
        workDir,
      );
    }
    return runPyDriver(
        source,
      `__strs = ${py(strs)}
__encoded = encode(__strs)
__result = {'encoded': __encoded, 'decoded': decode(__encoded)}`,
      workDir,
    );
  },
  expect(raw) {
    const strs = JSON.parse(raw);
    const encoded = strs.map((s) => `${s.length}#${s}`).join('');
    return { encoded, decoded: strs };
  },
  normalize(value) {
    return value;
  },
};

const cloneGraph = {
  id: 'clone-graph',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const lines = raw.split('\n').map((line) => line.trim());
    const n = Number(lines[0]);
    const adj = [[], ...lines.slice(1).map((line) => (line === '-' ? [] : splitNumbers(line)))];
    if (lang === 'ts') {
      return runTsDriver(
        source,
        `const __n = ${n};
const __adj = ${json(adj)};
const __nodes = Array.from({ length: __n + 1 }, (_, i) => ({ val: i, neighbors: [] }));
for (let i = 1; i <= __n; i += 1) for (const nb of __adj[i]) __nodes[i].neighbors.push(__nodes[nb]);
const __copy = cloneGraph(__nodes[1] ?? null);
const __out = [];
const __seen = new Set();
const __queue = __copy ? [__copy] : [];
while (__queue.length > 0) {
  const cur = __queue.shift();
  if (!cur || __seen.has(cur)) continue;
  __seen.add(cur);
  __out.push([cur.val, cur.neighbors.map((x) => x.val).sort((a, b) => a - b)]);
  for (const nb of cur.neighbors) __queue.push(nb);
}
__out.sort((a, b) => a[0] - b[0]);
return __out;`,
        workDir,
      );
    }
    return runPyDriver(
        source,
      `__n = ${n}
__adj = ${py(adj)}
__nodes = [Node(i) for i in range(__n + 1)]
__nodes[0] = None
for __i in range(1, __n + 1):
    for __nb in __adj[__i]:
        __nodes[__i].neighbors.append(__nodes[__nb])
__copy = clone_graph(__nodes[1] if __n >= 1 else None)
__out = []
__seen = set()
__queue = [__copy] if __copy else []
while __queue:
    __cur = __queue.pop(0)
    if __cur is None or id(__cur) in __seen:
        continue
    __seen.add(id(__cur))
    __out.append([__cur.val, sorted(x.val for x in __cur.neighbors)])
    __queue.extend(__cur.neighbors)
__result = sorted(__out)`,
      workDir,
    );
  },
  expect(raw) {
    const lines = raw.split('\n').map((line) => line.trim());
    const n = Number(lines[0]);
    return lines.slice(1).map((line, i) => [i + 1, line === '-' ? [] : splitNumbers(line)]);
  },
};

function parseEdges(raw) {
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [edge, weight] = part.split(':');
      const [from, to] = edge.split('-');
      return [from.trim(), to.trim(), Number(weight)];
    });
}

const dijkstra = {
  id: 'dijkstra',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const [edgesText, start] = raw.split('|').map((part) => part.trim());
    const edges = parseEdges(edgesText);
    if (lang === 'ts') {
      return runTsDriver(
        source,
        `const __edges = ${json(edges)};
const __start = ${json(start)};
const __graph = new Map();
const __ensure = (name) => {
  if (!__graph.has(name)) __graph.set(name, []);
  return __graph.get(name);
};
for (const [u, v, w] of __edges) {
  __ensure(u);
  __ensure(v);
  __graph.get(u).push({ to: v, weight: w });
  __graph.get(v).push({ to: u, weight: w });
}
return dijkstra(__graph, __start);`,
        workDir,
      );
    }
    return runPyDriver(
        source,
      `__edges = ${py(edges)}
__start = ${py(start)}
__graph = {}
for __u, __v, __w in __edges:
    __graph.setdefault(__u, [])
    __graph.setdefault(__v, [])
    __graph[__u].append((__v, __w))
    __graph[__v].append((__u, __w))
__result = dijkstra(__graph, __start)`,
      workDir,
    );
  },
  expect(raw) {
    const [edgesText, start] = raw.split('|').map((part) => part.trim());
    const graph = new Map();
    for (const [u, v, w] of parseEdges(edgesText)) {
      if (!graph.has(u)) graph.set(u, []);
      if (!graph.has(v)) graph.set(v, []);
      graph.get(u).push([v, w]);
      graph.get(v).push([u, w]);
    }
    const distance = new Map();
    for (const node of graph.keys()) distance.set(node, Infinity);
    distance.set(start, 0);
    const visited = new Set();
    while (visited.size < graph.size) {
      let current = null;
      for (const [node, d] of distance) {
        if (!visited.has(node) && (current === null || d < distance.get(current))) current = node;
      }
      if (current === null) break;
      visited.add(current);
      for (const [next, weight] of graph.get(current)) {
        distance.set(next, Math.min(distance.get(next), distance.get(current) + weight));
      }
    }
    return sortedObject(Object.fromEntries(distance));
  },
  normalize(value) {
    return sortedObject(value);
  },
};

const fenwick = {
  id: 'fenwick-tree',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const [valuesText, opsText] = raw.split('|').map((part) => part.trim());
    const values = splitNumbers(valuesText);
    const ops = opsText.split(',').map((part) => {
      const text = part.trim();
      const [name, arg] = text.replace(/\)$/, '').split('(');
      const [a, b] = arg.split(';').map(Number);
      return [name.trim(), a, b];
    });
    if (lang === 'ts') {
      return runTsDriver(
        source,
        `const __values = ${json(values)};
const __ops = ${json(ops)};
const __bit = new Array(__values.length + 1).fill(0);
for (let i = 0; i < __values.length; i += 1) add(__bit, i, __values[i]);
const __out = [];
for (const [name, a, b] of __ops) {
  if (name === 'add') add(__bit, a, b);
  else __out.push(rangeSum(__bit, a, b));
}
return __out;`,
        workDir,
      );
    }
    return runPyDriver(
        source,
      `__values = ${py(values)}
__ops = ${py(ops)}
__bit = [0] * (len(__values) + 1)
for __i, __v in enumerate(__values):
    add(__bit, __i, __v)
__out = []
for __name, __a, __b in __ops:
    if __name == 'add':
        add(__bit, __a, __b)
    else:
        __out.append(range_sum(__bit, __a, __b))
__result = __out`,
      workDir,
    );
  },
  expect(raw) {
    const [, opsText] = raw.split('|').map((part) => part.trim());
    const values = splitNumbers(raw.split('|')[0]);
    const bit = new Array(values.length + 1).fill(0);
    const prefix = (index) => {
      let total = 0;
      for (let x = index + 1; x > 0; x -= x & -x) total += bit[x];
      return total;
    };
    const add = (index, delta) => {
      for (let x = index + 1; x < bit.length; x += x & -x) bit[x] += delta;
    };
    values.forEach((value, i) => add(i, value));
    const answers = [];
    for (const part of opsText.split(',')) {
      const text = part.trim();
      const [name, arg] = text.replace(/\)$/, '').split('(');
      const [a, b] = arg.split(';').map(Number);
      if (name.trim() === 'add') add(a, b);
      else answers.push(prefix(b) - (a > 0 ? prefix(a - 1) : 0));
    }
    return answers;
  },
};

const segmentTree = {
  id: 'segment-tree',
  kind: 'custom',
  languages: ['ts', 'python'],
  run(raw, lang, workDir, source) {
    const [valuesText, rangeText] = raw.split('|').map((part) => part.trim());
    const values = splitNumbers(valuesText);
    const [left, right] = rangeText.split(';').map(Number);
    if (lang === 'ts') {
      return runTsDriver(
        source,
        `const __values = ${json(values)};
const __tree = build(__values);
let __size = 1;
while (__size < __values.length) __size *= 2;
return rangeMax(__tree, __size, ${left}, ${right});`,
        workDir,
      );
    }
    return runPyDriver(
        source,
      `__values = ${py(values)}
__tree = build(__values)
__size = 1
while __size < len(__values):
    __size *= 2
__result = range_max(__tree, __size, ${left}, ${right})`,
      workDir,
    );
  },
  expect(raw) {
    const [valuesText, rangeText] = raw.split('|').map((part) => part.trim());
    const values = splitNumbers(valuesText);
    const [left, right] = rangeText.split(';').map(Number);
    return Math.max(...values.slice(left, right + 1));
  },
};

export default Object.fromEntries(
  [linkedListCycle, copyRandomPointer, serializeDeserialize, encodeDecode, cloneGraph, dijkstra, fenwick, segmentTree].map(
    (adapter) => [adapter.id, adapter],
  ),
);

