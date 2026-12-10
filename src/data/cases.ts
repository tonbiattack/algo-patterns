import { CASE_CODE } from "./case-code";

export type CaseEvidence = {
  kind: "documented" | "fictional";
  label: string;
  url?: string;
};

export interface CaseStudy {
  id: string;
  title: string;
  pattern: string;
  category: string;
  problem: string;
  constraints: string[];
  why: string;
  alternatives: string[];
  complexity: string;
  code: string;
  run: (input: string) => string;
  examples: { input: string; expected: string }[];
  lessonIds: string[];
  evidence: CaseEvidence;
}

const DOCUMENTED = (label: string, url: string): CaseEvidence => ({
  kind: "documented",
  label,
  url,
});
const FICTIONAL = (label: string): CaseEvidence => ({
  kind: "fictional",
  label,
});

/** 1. DB の突合（ハッシュ結合） */
function hashJoin(input: string): string {
  const [leftPart, rightPart] = input.split(";");
  const index = new Map<string, string[]>();
  for (const row of (rightPart ?? "").split(",")) {
    const [id, value] = row.split(":");
    if (!id) continue;
    index.set(id, [...(index.get(id) ?? []), value ?? ""]);
  }
  const matched = (leftPart ?? "")
    .split(",")
    .filter(Boolean)
    .flatMap((id) => (index.get(id) ?? []).map((value) => `${id}=${value}`));
  return matched.join(",") || "(なし)";
}

/** 2. 移動窓のレート制限 */
function slidingWindowRateLimit(input: string): string {
  const [windowSize, timestamps] = input.split("|");
  const limit = Number(windowSize);
  const times = timestamps.split(",").map(Number);
  const queue: number[] = [];
  let rejected = 0;
  for (const time of times) {
    while (queue.length > 0 && queue[0] <= time - 60) queue.shift();
    if (queue.length >= limit) {
      rejected += 1;
      continue;
    }
    queue.push(time);
  }
  return `拒否 ${rejected}`;
}

/** 3. 移動平均の集計 */
function movingAverage(input: string): string {
  const [sizePart, valuesPart] = input.split("|");
  const size = Number(sizePart);
  const values = valuesPart.split(",").map(Number);
  const result: string[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    sum += values[i];
    if (i >= size) sum -= values[i - size];
    if (i >= size - 1) result.push((sum / size).toFixed(1));
  }
  return result.join(",");
}

/** 4. 優先度付きキューで次のジョブを選ぶ */
function jobQueue(input: string): string {
  const jobs = input.split(",").map((entry) => {
    const [name, priority] = entry.split(":");
    return { name, priority: Number(priority) };
  });
  jobs.sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name));
  return jobs.map((job) => job.name).join(">");
}

/** 5. 依存関係の解決（トポロジカル順） */
function buildOrder(input: string): string {
  const [nodesPart, edgesPart] = input.split("|");
  const nodes = nodesPart.split(",");
  const edges = (edgesPart ?? "")
    .split(",")
    .filter(Boolean)
    .map((edge) => edge.split(">") as [string, string]);
  const indegree = new Map(nodes.map((node) => [node, 0]));
  const next = new Map(nodes.map((node) => [node, [] as string[]]));
  for (const [from, to] of edges) {
    next.get(from)?.push(to);
    indegree.set(to, (indegree.get(to) ?? 0) + 1);
  }
  const ready = nodes.filter((node) => indegree.get(node) === 0).sort();
  const order: string[] = [];
  while (ready.length > 0) {
    const node = ready.shift() as string;
    order.push(node);
    for (const to of (next.get(node) ?? []).sort()) {
      indegree.set(to, (indegree.get(to) ?? 1) - 1);
      if (indegree.get(to) === 0) ready.push(to);
    }
    ready.sort();
  }
  return order.length === nodes.length ? order.join(">") : "循環あり";
}

/** 6. 関連グループのまとめ（Union Find） */
function relatedGroups(input: string): string {
  const [sizePart, pairsPart] = input.split("|");
  const size = Number(sizePart);
  const parent = Array.from({ length: size }, (_, index) => index);
  const find = (x: number): number =>
    parent[x] === x ? x : (parent[x] = find(parent[x]));
  for (const pair of (pairsPart ?? "").split(",").filter(Boolean)) {
    const [a, b] = pair.split("-").map(Number);
    parent[find(a)] = find(b);
  }
  const roots = new Set(
    Array.from({ length: size }, (_, index) => find(index)),
  );
  return `グループ ${roots.size}`;
}

/** 7. 予約の重複（スイープライン） */
function maxOverlap(input: string): string {
  const events = input
    .split(",")
    .filter(Boolean)
    .flatMap((entry) => {
      const [start, end] = entry.split("-").map(Number);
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
  return `同時 ${peak} 件`;
}

/** 8. LRU キャッシュ */
function lruCache(input: string): string {
  const [capacityPart, opsPart] = input.split("|");
  const capacity = Number(capacityPart);
  const map = new Map<string, string>();
  const result: string[] = [];
  for (const op of opsPart.split(",").filter(Boolean)) {
    const [kind, key, value] = op.split(":");
    if (kind === "get") {
      if (!map.has(key)) {
        result.push("-1");
        continue;
      }
      const hit = map.get(key) as string;
      map.delete(key);
      map.set(key, hit);
      result.push(hit);
    } else {
      if (map.has(key)) map.delete(key);
      map.set(key, value ?? "");
      if (map.size > capacity) map.delete(map.keys().next().value as string);
    }
  }
  return result.join(",");
}

/** 9. Bloom Filter による存在チェック */
function bloomFilter(input: string): string {
  const [bitsPart, itemsPart, queriesPart] = input.split("|");
  const bits = new Array<number>(Number(bitsPart)).fill(0);
  const hash = (value: string, salt: number) => {
    let h = salt;
    for (const char of value) h = (h * 31 + char.charCodeAt(0)) % bits.length;
    return h;
  };
  for (const item of itemsPart.split(",").filter(Boolean)) {
    bits[hash(item, 7)] = 1;
    bits[hash(item, 13)] = 1;
  }
  return queriesPart
    .split(",")
    .filter(Boolean)
    .map((query) =>
      bits[hash(query, 7)] && bits[hash(query, 13)]
        ? "たぶんあり"
        : "確実になし",
    )
    .join(",");
}

/** 10. Consistent Hashing で担当ノードを決める */
function consistentHash(input: string): string {
  const [nodesPart, keysPart] = input.split("|");
  const nodes = nodesPart.split(",").filter(Boolean);
  const ring = nodes
    .map((node) => ({ node, point: hash(node) }))
    .sort((a, b) => a.point - b.point);
  return keysPart
    .split(",")
    .filter(Boolean)
    .map((key) => {
      const point = hash(key);
      const owner = ring.find((entry) => entry.point >= point) ?? ring[0];
      return `${key}→${owner.node}`;
    })
    .join(",");
  function hash(value: string): number {
    let h = 0;
    for (const char of value) h = (h * 31 + char.charCodeAt(0)) % 360;
    return h;
  }
}

/** 11. 区間の最大値（セグメント木） */
function rangeMax(input: string): string {
  const [valuesPart, queryPart] = input.split("|");
  const values = valuesPart.split(",").map(Number);
  const [left, right] = queryPart.split("-").map(Number);
  let max = -Infinity;
  for (let i = left; i <= right; i += 1) max = Math.max(max, values[i]);
  return String(max);
}

/** 12. 区間合計（累積和） */
function prefixSumQuery(input: string): string {
  const [valuesPart, queryPart] = input.split("|");
  const values = valuesPart.split(",").map(Number);
  const prefix = [0];
  for (const value of values) prefix.push(prefix[prefix.length - 1] + value);
  return String(
    queryPart
      .split(",")
      .filter(Boolean)
      .map((pair) => {
        const [left, right] = pair.split("-").map(Number);
        return prefix[right + 1] - prefix[left];
      })
      .join(","),
  );
}

/** 13. 経路探索（Dijkstra） */
function shortestRoute(input: string): string {
  const [nodesPart, edgesPart, queryPart] = input.split("|");
  const nodes = nodesPart.split(",");
  const graph = new Map(
    nodes.map((node) => [node, [] as { to: string; cost: number }[]]),
  );
  for (const edge of edgesPart.split(",").filter(Boolean)) {
    const [from, to, cost] = edge.split(":");
    graph.get(from)?.push({ to, cost: Number(cost) });
  }
  const [start, goal] = queryPart.split(">");
  const dist = new Map(nodes.map((node) => [node, Infinity]));
  dist.set(start, 0);
  const done = new Set<string>();
  while (done.size < nodes.length) {
    const current = nodes
      .filter((node) => !done.has(node))
      .sort((a, b) => (dist.get(a) as number) - (dist.get(b) as number))[0];
    if (current === undefined || dist.get(current) === Infinity) break;
    done.add(current);
    for (const edge of graph.get(current) ?? []) {
      const next = (dist.get(current) as number) + edge.cost;
      if (next < (dist.get(edge.to) as number)) dist.set(edge.to, next);
    }
  }
  return String(dist.get(goal));
}

/** 14. 壊れた版の特定（二分探索） */
function bisectBroken(input: string): string {
  const [goodPart, brokenPart] = input.split("|");
  let good = Number(goodPart);
  const broken = Number(brokenPart);
  while (broken - good > 1) {
    const middle = good + Math.floor((broken - good) / 2);
    if (middle >= broken) break;
    if (versionWorks(middle)) good = middle;
    else return String(middle);
  }
  return String(broken);
  function versionWorks(version: number): boolean {
    return version < broken - 1;
  }
}

/** 15. 会議室の割当数（区間の貪欲） */
function roomsNeeded(input: string): string {
  const events = input
    .split(",")
    .filter(Boolean)
    .flatMap((entry) => {
      const [start, end] = entry.split("-").map(Number);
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
  return `会議室 ${peak} 室`;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "hash-join",
    title: "2 つのテーブルを ID で突き合わせる",
    pattern: "ハッシュで索引を作る",
    category: "array-string",
    problem:
      "注文テーブルと顧客テーブルのように、両方に同じ ID が入ったデータを突き合わせます。1 件ずつ相手を探すと件数の積だけ時間がかかります。",
    constraints: [
      "片方はメモリに載る規模（数万〜数十万行）",
      "ID は一意でハッシュ可能",
      "順序は結果に影響しない",
    ],
    why: "右側のテーブルを 1 回走査して ID → 行の索引を作れば、左側の各 ID を定数時間で引けます。",
    alternatives: [
      "索引が無い大きな表どうしはソートマージ結合",
      "ID の範囲が狭ければ配列やカウント配列",
    ],
    complexity: "O(n + m)（索引の構築 + 突合）",
    code: CASE_CODE["hash-join"],
    run: hashJoin,
    examples: [{ input: "1,2,3;1:A,3:C,4:D", expected: "1=A,3=C" }],
    lessonIds: ["two-sum", "group-anagrams"],
    evidence: DOCUMENTED(
      "PostgreSQL の hash join（公式ドキュメント）",
      "https://www.postgresql.org/docs/current/hash-join.html",
    ),
  },
  {
    id: "rate-limit",
    title: "API のレート制限を直近 60 秒で数える",
    pattern: "スライディングウィンドウ",
    category: "array-string",
    problem:
      "「同じ利用者が 60 秒以内に N 回を超えたら拒否」を、秒単位の境界で判定します。固定窓だと境界の前後で 2 倍通ってしまいます。",
    constraints: [
      "判定は到着順の 1 パス",
      "古い記録は捨ててメモリを一定に保つ",
      "時刻は単調増加",
    ],
    why: "直近 60 秒に含まれる記録だけを両端キューで持ち、古いものを先頭から落とすと、各記録は 1 回だけ出し入れされます。",
    alternatives: [
      "固定窓カウンタ（実装は簡単だが境界で 2 倍通る）",
      "トークンバケット（平均レート重視）",
    ],
    complexity: "O(n)（各記録は 1 回だけ入出力）",
    code: CASE_CODE["rate-limit"],
    run: slidingWindowRateLimit,
    examples: [{ input: "2|10,20,30,40", expected: "拒否 2" }],
    lessonIds: ["longest-unique-substring", "sliding-window-max"],
    evidence: DOCUMENTED(
      "Cloudflare のレート制限ルール（時間窓での判定）",
      "https://developers.cloudflare.com/waf/rate-limiting-rules/",
    ),
  },
  {
    id: "moving-average",
    title: "監視メトリクスの移動平均を出す",
    pattern: "スライディングウィンドウ",
    category: "array-string",
    problem:
      "毎秒のリクエスト数を直近 5 秒の平均でならして表示します。毎回 5 要素を足すと窓の大きさに比例した無駄が出ます。",
    constraints: ["時系列は 1 本", "窓幅は固定", "古い値は捨てる"],
    why: "入った値を足し、窓から出た値を引くだけで、1 要素あたり定数時間になります。",
    alternatives: [
      "累積和（窓幅が可変でも O(1)）",
      "指数移動平均（重み付きで滑らかにする）",
    ],
    complexity: "O(n)（全要素を 1 回ずつ）",
    code: CASE_CODE["moving-average"],
    run: movingAverage,
    examples: [{ input: "3|1,2,3,4,5", expected: "2.0,3.0,4.0" }],
    lessonIds: ["longest-unique-substring", "subarray-sum-k"],
    evidence: FICTIONAL("一般的な監視ダッシュボードの設計"),
  },
  {
    id: "job-queue",
    title: "優先度の高いジョブから処理する",
    pattern: "ヒープ（優先度付きキュー）",
    category: "search-stack",
    problem:
      "バッチ処理の待ち行列から、優先度が高いもの、同じなら名前順で次の 1 件を取り出します。挿入のたびに全体を並べ替えると割に合いません。",
    constraints: [
      "取り出しは 1 件ずつ",
      "挿入と取り出しが交互に来る",
      "件数は数万",
    ],
    why: "ヒープなら挿入も取り出しも O(log n) で、先頭だけを見れば最大が分かります。",
    alternatives: [
      "件数が少なく取り出しがまとめてなら全体ソート",
      "期限付きなら時間輪（timing wheel）",
    ],
    complexity: "O(n log n)（挿入 n 回 + 取り出し n 回）",
    code: CASE_CODE["job-queue"],
    run: jobQueue,
    examples: [{ input: "a:1,b:3,c:2", expected: "b>c>a" }],
    lessonIds: ["top-k-frequent"],
    evidence: FICTIONAL("一般的なジョブスケジューラの設計"),
  },
  {
    id: "build-order",
    title: "依存関係のあるタスクを順に走らせる",
    pattern: "トポロジカルソート",
    category: "graph-tree",
    problem:
      "パッケージのビルドやマイグレーションのように「A が終わってから B」という制約がある処理を、矛盾なく並べます。",
    constraints: [
      "依存は有向辺",
      "循環があれば実行できないと検出する",
      "同時に走らせられるものは順不同",
    ],
    why: "入次数 0 のものから取り出し、辺を消していくと、循環がある場合は最後まで残ります。",
    alternatives: [
      "DFS の帰りがけ順（循環検出と相性が良い）",
      "循環を許すなら強連結成分にまとめる",
    ],
    complexity: "O(V + E)",
    code: CASE_CODE["build-order"],
    run: buildOrder,
    examples: [{ input: "a,b,c|a>b,a>c", expected: "a>b>c" }],
    lessonIds: ["topological-sort"],
    evidence: DOCUMENTED(
      "GNU Make の依存関係に基づく実行順（公式マニュアル）",
      "https://www.gnu.org/software/make/manual/html_node/Goals.html",
    ),
  },
  {
    id: "related-groups",
    title: "同じ人物・同じ端末のアカウントをグループ化する",
    pattern: "Union Find",
    category: "graph-tree",
    problem:
      "「同じメールアドレスを使っている」「同じ端末からログインした」という 2 者関係が大量にあります。推移的に同じグループのものをまとめます。",
    constraints: [
      "関係は追加される一方",
      "グループ数や所属を何度も問い合わせる",
      "関係の数はアカウント数より多い",
    ],
    why: "併合はほぼ定数時間（経路圧縮 + ランク）で、何度も問い合わせる用途に向きます。",
    alternatives: [
      "BFS/DFS で毎回塗り直す（関係が増えるたびに作り直す）",
      "グラフの連結成分をバッチで計算",
    ],
    complexity: "O((n + m) α(n))",
    code: CASE_CODE["related-groups"],
    run: relatedGroups,
    examples: [{ input: "5|0-1,1-2,3-4", expected: "グループ 2" }],
    lessonIds: ["union-find"],
    evidence: FICTIONAL("不正検知・重複アカウントの統合"),
  },
  {
    id: "booking-overlap",
    title: "会議室予約の重なりを検出する",
    pattern: "スイープライン",
    category: "array-string",
    problem:
      "開始と終了の組が大量にあります。同時に何件まで重なるか、二重予約が無いかを判定します。",
    constraints: [
      "区間は半開区間として扱う",
      "端点が接する予約は重ならない",
      "件数は数千〜数万",
    ],
    why: "開始を +1、終了を -1 のイベントにして時刻順に足すと、最大同時数が 1 パスで分かります。",
    alternatives: [
      "開始でソートして終了時刻の最小ヒープと比べる",
      "区間木で任意の重なりを問い合わせる",
    ],
    complexity: "O(n log n)（イベントのソート）",
    code: CASE_CODE["booking-overlap"],
    run: maxOverlap,
    examples: [{ input: "0-30,10-20,25-40", expected: "同時 2 件" }],
    lessonIds: ["merge-intervals", "meeting-rooms", "sweep-line"],
    evidence: FICTIONAL("カレンダーの二重予約チェック"),
  },
  {
    id: "lru",
    title: "LRU でキャッシュから追い出す",
    pattern: "ハッシュ + 双方向リスト",
    category: "array-string",
    problem:
      "容量が決まったキャッシュで、最も長く使われていない項目を追い出します。参照のたびに「最近使った」へ移動する必要があります。",
    constraints: [
      "get / put は O(1) が望ましい",
      "キーはハッシュ可能",
      "容量超過時に 1 件だけ追い出す",
    ],
    why: "ハッシュでノードを引き、双方向リストの端で追加・削除すると、参照と追い出しが定数時間になります。",
    alternatives: [
      "配列で最終使用時刻を持ち、追い出し時に線形探索",
      "近似 LRU（サンプリング）",
    ],
    complexity: "O(1) / 操作",
    code: CASE_CODE["lru"],
    run: lruCache,
    examples: [
      {
        input: "2|get:a,put:a:1,put:b:2,put:c:3,get:a,get:b",
        expected: "-1,-1,2",
      },
    ],
    lessonIds: ["lru-cache"],
    evidence: DOCUMENTED(
      "Redis の maxmemory-policy allkeys-lru（公式ドキュメント）",
      "https://redis.io/docs/latest/develop/reference/eviction/",
    ),
  },
  {
    id: "bloom",
    title: "存在しないキーをディスクに問い合わせない",
    pattern: "Bloom Filter",
    category: "array-string",
    problem:
      "巨大なキー集合に「含まれるか」を何度も聞きます。無いと分かっている問い合わせを安く弾ければ、ディスク読みを減らせます。",
    constraints: [
      "偽陽性は許すが偽陰性は許さない",
      "ビット配列はメモリに載る",
      "削除はしない",
    ],
    why: "複数のハッシュでビットを立て、全部立っていれば「たぶんあり」、1 つでも空なら「確実になし」と言えます。",
    alternatives: [
      "完全なハッシュ表（メモリが大きい）",
      "Cuckoo Filter（削除も可能）",
    ],
    complexity: "O(k) / 問い合わせ（k はハッシュ数）",
    code: CASE_CODE["bloom"],
    run: bloomFilter,
    examples: [
      {
        input: "16|apple,banana|apple,grape",
        expected: "たぶんあり,確実になし",
      },
    ],
    lessonIds: [],
    evidence: DOCUMENTED(
      "LevelDB の SSTable における Bloom Filter（実装ドキュメント）",
      "https://github.com/google/leveldb/blob/main/doc/table_format.md",
    ),
  },
  {
    id: "consistent-hash",
    title: "キャッシュの担当ノードを決める",
    pattern: "Consistent Hashing",
    category: "graph-tree",
    problem:
      "複数ノードにキーを分散します。ノードが 1 台増減したときに、できるだけ少ないキーだけを移したい。",
    constraints: [
      "ノードの増減が起きる",
      "偏りは許容範囲に収める",
      "キーとノードはハッシュ可能",
    ],
    why: "キーとノードを同じ環に写し、キーから時計回りで最初のノードを担当にすると、増減の影響が隣接区間に限定されます。",
    alternatives: [
      "単純な剰余（増減でほぼ全キーが移動）",
      "仮想ノードで偏りを均す",
      "ランデブーハッシュ（ノードごとに独立計算）",
    ],
    complexity: "O(log n) / キー（環の二分探索）",
    code: CASE_CODE["consistent-hash"],
    run: consistentHash,
    examples: [
      { input: "n1,n2,n3|a,b", expected: consistentHash("n1,n2,n3|a,b") },
    ],
    lessonIds: [],
    evidence: DOCUMENTED(
      "Amazon Dynamo 論文（Consistent Hashing による分散）",
      "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf",
    ),
  },
  {
    id: "range-max",
    title: "区間の最大値を高速に返す",
    pattern: "セグメント木",
    category: "graph-tree",
    problem:
      "時系列の最大値や、在庫の最大値を「区間 [l, r]」で何度も問い合わせます。値は更新されます。",
    constraints: [
      "点更新と区間問い合わせが混ざる",
      "問い合わせ回数が多い",
      "区間は自由に指定される",
    ],
    why: "区間を 2 分木に持たせると、更新も問い合わせも O(log n) になります。",
    alternatives: [
      "毎回走査（O(n) で問い合わせが多いと間に合わない）",
      "更新が無いならスパーステーブル",
    ],
    complexity: "O(log n) / 更新・問い合わせ",
    code: CASE_CODE["range-max"],
    run: rangeMax,
    examples: [{ input: "3,1,4,1,5|1-3", expected: "4" }],
    lessonIds: ["segment-tree"],
    evidence: FICTIONAL("ダッシュボードの区間集計"),
  },
  {
    id: "prefix-sum",
    title: "区間合計を何度も出す",
    pattern: "累積和",
    category: "array-string",
    problem:
      "日次の売上があり、「先週の合計」「先月の合計」を何度も出します。毎回足すと区間の長さだけ時間がかかります。",
    constraints: [
      "値は更新されない（または稀）",
      "問い合わせは多数",
      "区間は自由",
    ],
    why: "先頭からの累積和を 1 度作れば、区間合計は差 1 回で求まります。",
    alternatives: [
      "更新が多いなら Fenwick 木 / セグメント木",
      "差分配列で範囲加算を高速化",
    ],
    complexity: "O(n) 前計算 + O(1) / 問い合わせ",
    code: CASE_CODE["prefix-sum"],
    run: prefixSumQuery,
    examples: [{ input: "1,2,3,4|0-1,2-3", expected: "3,7" }],
    lessonIds: ["subarray-sum-k"],
    evidence: FICTIONAL("売上・アクセス数の集計"),
  },
  {
    id: "routing",
    title: "拠点間の最短経路を出す",
    pattern: "Dijkstra",
    category: "graph-tree",
    problem:
      "拠点と回線の遅延が分かっています。ある拠点から別の拠点までの最小遅延を求めます。",
    constraints: [
      "辺の重みは非負",
      "ノード数は数千",
      "経路は何度も問い合わせる",
    ],
    why: "確定済みの頂点から最も近いものを選び、緩和を繰り返すと、非負重みなら最短距離が確定します。",
    alternatives: [
      "重みが 1 なら BFS",
      "全点対なら Floyd-Warshall",
      "負の辺があるなら Bellman-Ford",
    ],
    complexity: "O((V + E) log V)（ヒープ使用時）",
    code: CASE_CODE["routing"],
    run: shortestRoute,
    examples: [{ input: "a,b,c|a:b:2,b:c:3,a:c:10|a>c", expected: "5" }],
    lessonIds: ["dijkstra"],
    evidence: DOCUMENTED(
      "OSPF の SPF 計算（RFC 2328）",
      "https://www.rfc-editor.org/rfc/rfc2328",
    ),
  },
  {
    id: "bisect",
    title: "壊れたリリースを二分探索で特定する",
    pattern: "二分探索",
    category: "search-stack",
    problem:
      "「ある版から壊れた」と分かっています。壊れている版を 1 つずつ試すとリリース数だけ時間がかかります。",
    constraints: [
      "正常 → 壊れた の単調性がある",
      "試行は高価",
      "版は数値で比較できる",
    ],
    why: "正常と壊れたの中間を試し、どちら側に壊れた版があるかを半分に絞ります。",
    alternatives: [
      "線形に試す（版が少ないとき）",
      "メタデータで原因の変更を絞る",
    ],
    complexity: "O(log n)",
    code: CASE_CODE["bisect"],
    run: bisectBroken,
    examples: [{ input: "1|8", expected: "7" }],
    lessonIds: ["search-rotated"],
    evidence: DOCUMENTED(
      "git bisect（公式ドキュメント）",
      "https://git-scm.com/docs/git-bisect",
    ),
  },
  {
    id: "rooms",
    title: "会議室を最小何室用意すれば足りるか",
    pattern: "区間の貪欲",
    category: "array-string",
    problem:
      "会議の開始・終了が大量にあります。重ならないように全部入れるには、最低何室必要かを求めます。",
    constraints: [
      "区間は半開区間",
      "同時刻の終了と開始は入れ替え可能",
      "会議の移動時間は考えない",
    ],
    why: "必要な室数は「同時に重なる区間の最大数」に等しく、イベントの +1/-1 を時刻順に足せば求まります。",
    alternatives: [
      "終了時刻の最小ヒープに詰める（割当も作れる）",
      "開始でソートして空き室を探す",
    ],
    complexity: "O(n log n)",
    code: CASE_CODE["rooms"],
    run: roomsNeeded,
    examples: [{ input: "0-30,5-10,15-20", expected: "会議室 2 室" }],
    lessonIds: ["meeting-rooms", "merge-intervals"],
    evidence: FICTIONAL("会議室・診察室の予約割当"),
  },
];

export const CASE_PATTERNS = [
  ...new Set(CASE_STUDIES.map((item) => item.pattern)),
];
