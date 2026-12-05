function parseDirected(raw) {
  const tokens = raw
    .trim()
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const nodes = [];
  const edges = [];
  const see = (id) => {
    if (!nodes.includes(id)) nodes.push(id);
  };
  for (const token of tokens) {
    const match = token.match(/^([A-Za-z0-9_]+)\s*->\s*([A-Za-z0-9_]+)$/);
    if (!match) throw new Error(`bad directed edge: ${token}`);
    const from = match[1];
    const to = match[2];
    see(from);
    see(to);
    if (!edges.some((e) => e[0] === from && e[1] === to)) edges.push([from, to]);
  }
  return { nodes, edges };
}

function parseUndirected(raw) {
  const tokens = raw
    .trim()
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const nodes = [];
  const edges = [];
  const see = (id) => {
    if (!nodes.includes(id)) nodes.push(id);
  };
  for (const token of tokens) {
    const match = token.match(/^([A-Za-z0-9_]+)\s*(?:-|–|—)\s*([A-Za-z0-9_]+)$/);
    if (!match) throw new Error(`bad undirected edge: ${token}`);
    const from = match[1];
    const to = match[2];
    see(from);
    see(to);
    if (!edges.some((e) => (e[0] === from && e[1] === to) || (e[0] === to && e[1] === from))) {
      edges.push([from, to]);
    }
  }
  return { nodes, edges };
}

function parseNumbers(text) {
  return text
    .trim()
    .replace(/^\[/, '')
    .replace(/\]$/, '')
    .split(/[\s,]+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => Number(p));
}

export default {
  'tarjan-scc': {
    fn: 'tarjanScc',
    args: (raw) => {
      const { nodes, edges } = parseDirected(raw);
      return [nodes, edges];
    },
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  bridges: {
    fn: 'bridges',
    args: (raw) => {
      const { nodes, edges } = parseUndirected(raw);
      return [nodes, edges];
    },
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'articulation-points': {
    fn: 'articulationPoints',
    args: (raw) => {
      const { nodes, edges } = parseUndirected(raw);
      return [nodes, edges];
    },
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'bipartite-check': {
    fn: 'isBipartite',
    args: (raw) => {
      const { nodes, edges } = parseUndirected(raw);
      return [nodes, edges];
    },
    expect: (output) => output.trim() === 'true',
    normalize: (value) => Boolean(value),
  },
  lca: {
    fn: 'lca',
    args: (raw) => {
      const [parentPart, queryPart] = raw.split('|');
      const parent = parseNumbers(parentPart);
      const [u, v] = parseNumbers(queryPart);
      return [parent, u, v];
    },
    expect: (output) => Number(output.trim()),
  },
};
