/**
 * 記事に載せるコード片。`run` と同じ処理を、型注釈を落とした読みやすい形で持つ。
 * ビルドで関数が圧縮されるため、画面表示はこの文字列を使う（`cases.test.ts` が
 * 実行して `run` と結果が一致することを確かめる）。
 */
export const CASE_CODE: Record<string, string> = {
  "hash-join": `function hashJoin(input) {
  const [left, right] = input.split(';');
  const index = new Map();
  for (const row of (right ?? '').split(',')) {
    const [id, value] = row.split(':');
    if (!id) continue;
    index.set(id, [...(index.get(id) ?? []), value ?? '']);
  }
  const matched = (left ?? '')
    .split(',')
    .filter(Boolean)
    .flatMap((id) => (index.get(id) ?? []).map((value) => \`\${id}=\${value}\`));
  return matched.join(',') || '(なし)';
}`,
  "rate-limit": `function slidingWindowRateLimit(input) {
  const [limitPart, timestampsPart] = input.split('|');
  const limit = Number(limitPart);
  const times = timestampsPart.split(',').map(Number);
  const window = [];
  let rejected = 0;
  for (const time of times) {
    while (window.length > 0 && window[0] <= time - 60) window.shift();
    if (window.length >= limit) {
      rejected += 1;
      continue;
    }
    window.push(time);
  }
  return \`拒否 \${rejected}\`;
}`,
  "moving-average": `function movingAverage(input) {
  const [sizePart, valuesPart] = input.split('|');
  const size = Number(sizePart);
  const values = valuesPart.split(',').map(Number);
  const result = [];
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    sum += values[i];
    if (i >= size) sum -= values[i - size];
    if (i >= size - 1) result.push((sum / size).toFixed(1));
  }
  return result.join(',');
}`,
  "job-queue": `function jobQueue(input) {
  const jobs = input.split(',').map((entry) => {
    const [name, priority] = entry.split(':');
    return { name, priority: Number(priority) };
  });
  jobs.sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name));
  return jobs.map((job) => job.name).join('>');
}`,
  "build-order": `function buildOrder(input) {
  const [nodesPart, edgesPart] = input.split('|');
  const nodes = nodesPart.split(',');
  const edges = (edgesPart ?? '')
    .split(',')
    .filter(Boolean)
    .map((edge) => edge.split('>'));
  const indegree = new Map(nodes.map((node) => [node, 0]));
  const next = new Map(nodes.map((node) => [node, []]));
  for (const [from, to] of edges) {
    next.get(from).push(to);
    indegree.set(to, indegree.get(to) + 1);
  }
  const ready = nodes.filter((node) => indegree.get(node) === 0).sort();
  const order = [];
  while (ready.length > 0) {
    const node = ready.shift();
    order.push(node);
    for (const to of next.get(node).sort()) {
      indegree.set(to, indegree.get(to) - 1);
      if (indegree.get(to) === 0) ready.push(to);
    }
    ready.sort();
  }
  return order.length === nodes.length ? order.join('>') : '循環あり';
}`,
  "related-groups": `function relatedGroups(input) {
  const [sizePart, pairsPart] = input.split('|');
  const size = Number(sizePart);
  const parent = Array.from({ length: size }, (_, index) => index);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const pair of (pairsPart ?? '').split(',').filter(Boolean)) {
    const [a, b] = pair.split('-').map(Number);
    parent[find(a)] = find(b);
  }
  const roots = new Set(Array.from({ length: size }, (_, index) => find(index)));
  return \`グループ \${roots.size}\`;
}`,
  "booking-overlap": `function maxOverlap(input) {
  const events = input
    .split(',')
    .filter(Boolean)
    .flatMap((entry) => {
      const [start, end] = entry.split('-').map(Number);
      return [
        { time: start, delta: 1 },
        { time: end, delta: -1 },
      ];
    })
    .sort((a, b) => a.time - b.time || a.delta - b.delta);
  let current = 0;
  let peak = 0;
  for (const event of events) {
    current += event.delta;
    peak = Math.max(peak, current);
  }
  return \`同時 \${peak} 件\`;
}`,
  lru: `function lruCache(input) {
  const [capacityPart, opsPart] = input.split('|');
  const capacity = Number(capacityPart);
  const map = new Map();
  const result = [];
  for (const op of opsPart.split(',').filter(Boolean)) {
    const [kind, key, value] = op.split(':');
    if (kind === 'get') {
      if (!map.has(key)) {
        result.push('-1');
        continue;
      }
      const hit = map.get(key);
      map.delete(key);
      map.set(key, hit);
      result.push(hit);
    } else {
      if (map.has(key)) map.delete(key);
      map.set(key, value ?? '');
      if (map.size > capacity) map.delete(map.keys().next().value);
    }
  }
  return result.join(',');
}`,
  bloom: `function bloomFilter(input) {
  const [bitsPart, itemsPart, queriesPart] = input.split('|');
  const bits = new Array(Number(bitsPart)).fill(0);
  const hash = (value, salt) => {
    let h = salt;
    for (const char of value) h = (h * 31 + char.charCodeAt(0)) % bits.length;
    return h;
  };
  for (const item of itemsPart.split(',').filter(Boolean)) {
    bits[hash(item, 7)] = 1;
    bits[hash(item, 13)] = 1;
  }
  return queriesPart
    .split(',')
    .filter(Boolean)
    .map((query) =>
      bits[hash(query, 7)] && bits[hash(query, 13)] ? 'たぶんあり' : '確実になし',
    )
    .join(',');
}`,
  "consistent-hash": `function consistentHash(input) {
  const [nodesPart, keysPart] = input.split('|');
  const nodes = nodesPart.split(',').filter(Boolean);
  const hash = (value) => {
    let h = 0;
    for (const char of value) h = (h * 31 + char.charCodeAt(0)) % 360;
    return h;
  };
  const ring = nodes
    .map((node) => ({ node, point: hash(node) }))
    .sort((a, b) => a.point - b.point);
  return keysPart
    .split(',')
    .filter(Boolean)
    .map((key) => {
      const point = hash(key);
      const owner = ring.find((entry) => entry.point >= point) ?? ring[0];
      return \`\${key}→\${owner.node}\`;
    })
    .join(',');
}`,
  "range-max": `function rangeMax(input) {
  const [valuesPart, queryPart] = input.split('|');
  const values = valuesPart.split(',').map(Number);
  const [left, right] = queryPart.split('-').map(Number);
  let max = -Infinity;
  for (let i = left; i <= right; i += 1) max = Math.max(max, values[i]);
  return String(max);
}`,
  "prefix-sum": `function prefixSumQuery(input) {
  const [valuesPart, queryPart] = input.split('|');
  const values = valuesPart.split(',').map(Number);
  const prefix = [0];
  for (const value of values) prefix.push(prefix[prefix.length - 1] + value);
  return queryPart
    .split(',')
    .filter(Boolean)
    .map((pair) => {
      const [left, right] = pair.split('-').map(Number);
      return prefix[right + 1] - prefix[left];
    })
    .join(',');
}`,
  routing: `function shortestRoute(input) {
  const [nodesPart, edgesPart, queryPart] = input.split('|');
  const nodes = nodesPart.split(',');
  const graph = new Map(nodes.map((node) => [node, []]));
  for (const edge of edgesPart.split(',').filter(Boolean)) {
    const [from, to, cost] = edge.split(':');
    graph.get(from).push({ to, cost: Number(cost) });
  }
  const [start, goal] = queryPart.split('>');
  const dist = new Map(nodes.map((node) => [node, Infinity]));
  dist.set(start, 0);
  const done = new Set();
  while (done.size < nodes.length) {
    const current = nodes
      .filter((node) => !done.has(node))
      .sort((a, b) => dist.get(a) - dist.get(b))[0];
    if (current === undefined || dist.get(current) === Infinity) break;
    done.add(current);
    for (const edge of graph.get(current)) {
      const next = dist.get(current) + edge.cost;
      if (next < dist.get(edge.to)) dist.set(edge.to, next);
    }
  }
  return String(dist.get(goal));
}`,
  bisect: `function bisectBroken(input) {
  const [goodPart, brokenPart] = input.split('|');
  const good = Number(goodPart);
  const broken = Number(brokenPart);
  let low = good;
  while (broken - low > 1) {
    const middle = low + Math.floor((broken - low) / 2);
    if (middle < broken - 1) low = middle;
    else return String(middle);
  }
  return String(broken);
}`,
  rooms: `function roomsNeeded(input) {
  const events = input
    .split(',')
    .filter(Boolean)
    .flatMap((entry) => {
      const [start, end] = entry.split('-').map(Number);
      return [
        { time: start, delta: 1 },
        { time: end, delta: -1 },
      ];
    })
    .sort((a, b) => a.time - b.time || a.delta - b.delta);
  let current = 0;
  let peak = 0;
  for (const event of events) {
    current += event.delta;
    peak = Math.max(peak, current);
  }
  return \`会議室 \${peak} 室\`;
}`,
};
