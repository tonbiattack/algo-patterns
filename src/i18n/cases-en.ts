/**
 * English text for the case studies in `src/data/cases.ts`, keyed by study id.
 *
 * The shared `complexity` field and the `evidence` / `lessonIds` fields stay in
 * the case data and are not translated here.
 */
export interface CaseTextEn {
  title: string;
  pattern: string;
  problem: string;
  constraints: string[];
  why: string;
  alternatives: string[];
}

export const CASES_EN: Record<string, CaseTextEn> = {
  "hash-join": {
    title: "Match two tables by ID",
    pattern: "Build an index with hashing",
    problem:
      "Match data that has the same ID in both, such as an orders table and a customers table. Searching for the other side one record at a time takes time proportional to the product of the record counts.",
    constraints: [
      "One side is small enough to fit in memory (tens of thousands to a few hundred thousand rows)",
      "IDs are unique and hashable",
      "Order does not affect the result",
    ],
    why: "Scan the right table once to build an ID → row index, and each ID on the left can be looked up in constant time.",
    alternatives: [
      "For two large tables without an index, use a sort-merge join",
      "If the ID range is narrow, use an array or a counting array",
    ],
  },
  "rate-limit": {
    title: "Count an API rate limit over the last 60 seconds",
    pattern: "Sliding window",
    problem:
      "Decide “reject if the same user exceeds N requests within 60 seconds” at second-level boundaries. With a fixed window, twice the limit can slip through around the boundary.",
    constraints: [
      "Decisions are made in a single pass in arrival order",
      "Discard old records to keep memory constant",
      "Timestamps are monotonically increasing",
    ],
    why: "Keep only the records within the last 60 seconds in a deque and drop old ones from the front; each record is inserted and removed exactly once.",
    alternatives: [
      "Fixed-window counter (simple to implement, but twice the limit can pass at the boundary)",
      "Token bucket (emphasises the average rate)",
    ],
  },
  "moving-average": {
    title: "Compute a moving average of a monitoring metric",
    pattern: "Sliding window",
    problem:
      "Smooth and display the requests per second as the average of the last 5 seconds. Summing 5 elements every time wastes work proportional to the window size.",
    constraints: [
      "There is a single time series",
      "The window width is fixed",
      "Old values are discarded",
    ],
    why: "Just add the incoming value and subtract the value leaving the window, giving constant time per element.",
    alternatives: [
      "Prefix sums (O(1) even with a variable window width)",
      "Exponential moving average (weighted smoothing)",
    ],
  },
  "job-queue": {
    title: "Process jobs starting with the highest priority",
    pattern: "Heap (priority queue)",
    problem:
      "From a batch-processing queue, take the next job: the highest priority one, breaking ties by name. Re-sorting everything on each insertion does not pay off.",
    constraints: [
      "Jobs are taken out one at a time",
      "Insertions and removals alternate",
      "There are tens of thousands of jobs",
    ],
    why: "With a heap, both insertion and removal are O(log n), and the maximum is visible at the top.",
    alternatives: [
      "If there are few jobs and they are all taken out at once, sort everything",
      "If jobs have deadlines, use a timing wheel",
    ],
  },
  "build-order": {
    title: "Run dependent tasks in order",
    pattern: "Topological sort",
    problem:
      "Order steps that have constraints like “B after A finishes”, such as package builds or migrations, without contradiction.",
    constraints: [
      "Dependencies are directed edges",
      "Detect cycles and report that execution is impossible",
      "Tasks that can run at the same time may be in any order",
    ],
    why: "Repeatedly take a node with indegree 0 and remove its edges; if there is a cycle, those nodes remain at the end.",
    alternatives: [
      "DFS postorder (works well with cycle detection)",
      "If cycles are allowed, collapse strongly connected components",
    ],
  },
  "related-groups": {
    title: "Group accounts belonging to the same person or device",
    pattern: "Union Find",
    problem:
      "There are many pairwise relations such as “share an email address” and “logged in from the same device”. Group together items that belong to the same group transitively.",
    constraints: [
      "Relations are only added",
      "The number of groups and membership are queried many times",
      "There are more relations than accounts",
    ],
    why: "Merging is almost constant time (path compression + rank), which suits workloads with many queries.",
    alternatives: [
      "Re-run BFS/DFS from scratch each time (rebuilt whenever a relation is added)",
      "Compute the graph's connected components in a batch",
    ],
  },
  "booking-overlap": {
    title: "Detect overlapping meeting room bookings",
    pattern: "Sweep line",
    problem:
      "There are many start/end pairs. Determine how many can overlap at the same time, and whether there are any double bookings.",
    constraints: [
      "Treat intervals as half-open",
      "Bookings that only touch at an endpoint do not overlap",
      "There are thousands to tens of thousands of bookings",
    ],
    why: "Turn starts into +1 events and ends into -1 events and accumulate them in time order; the maximum simultaneous count is found in one pass.",
    alternatives: [
      "Sort by start time and compare against a min-heap of end times",
      "Query arbitrary overlaps with an interval tree",
    ],
  },
  lru: {
    title: "Evict from a cache with LRU",
    pattern: "Hash + doubly linked list",
    problem:
      "In a capacity-limited cache, evict the least recently used item. Each access must move the item to “most recently used”.",
    constraints: [
      "get / put should be O(1)",
      "Keys are hashable",
      "Evict exactly one item when the capacity is exceeded",
    ],
    why: "Look nodes up with a hash table and add/remove them at the ends of a doubly linked list, making access and eviction constant time.",
    alternatives: [
      "Store the last-used time in an array and linearly search on eviction",
      "Approximate LRU (sampling)",
    ],
  },
  bloom: {
    title: "Avoid querying the disk for keys that do not exist",
    pattern: "Bloom filter",
    problem:
      "Ask a huge key set many times whether a key is contained. If queries known to be absent can be rejected cheaply, disk reads decrease.",
    constraints: [
      "False positives are allowed, false negatives are not",
      "The bit array fits in memory",
      "There are no deletions",
    ],
    why: "Set bits with several hashes: if all are set, the key is “probably present”; if any is empty, it is “definitely absent”.",
    alternatives: [
      "A full hash table (uses more memory)",
      "Cuckoo filter (supports deletions)",
    ],
  },
  "consistent-hash": {
    title: "Choose the node responsible for a cache key",
    pattern: "Consistent hashing",
    problem:
      "Distribute keys across multiple nodes. When a node is added or removed, move as few keys as possible.",
    constraints: [
      "Nodes are added and removed over time",
      "Keep skew within an acceptable range",
      "Keys and nodes are hashable",
    ],
    why: "Map keys and nodes onto the same ring and assign each key to the first node clockwise from it; additions and removals then affect only neighbouring ranges.",
    alternatives: [
      "Simple modulo (almost every key moves when a node is added or removed)",
      "Virtual nodes to even out skew",
      "Rendezvous hashing (computed independently per node)",
    ],
  },
  "range-max": {
    title: "Return a range maximum quickly",
    pattern: "Segment tree",
    problem:
      "Query the maximum of a time series or of stock levels over the interval [l, r] many times. Values are updated.",
    constraints: [
      "Point updates and range queries are mixed",
      "There are many queries",
      "Intervals are specified freely",
    ],
    why: "Storing intervals in a binary tree makes both updates and queries O(log n).",
    alternatives: [
      "Scan every time (O(n); too slow when there are many queries)",
      "If there are no updates, use a sparse table",
    ],
  },
  "prefix-sum": {
    title: "Compute range sums many times",
    pattern: "Prefix sum",
    problem:
      "Given daily sales, compute totals such as “last week's total” and “last month's total” many times. Summing them fresh each time costs time proportional to the interval length.",
    constraints: [
      "Values are not updated (or only rarely)",
      "There are many queries",
      "Intervals are arbitrary",
    ],
    why: "Build prefix sums from the start once, and a range sum is a single subtraction.",
    alternatives: [
      "If updates are frequent, use a Fenwick tree / segment tree",
      "Use a difference array to speed up range addition",
    ],
  },
  routing: {
    title: "Find the shortest path between sites",
    pattern: "Dijkstra",
    problem:
      "Sites and link latencies are known. Find the minimum latency from one site to another.",
    constraints: [
      "Edge weights are non-negative",
      "There are thousands of nodes",
      "Paths are queried many times",
    ],
    why: "Repeatedly pick the closest unsettled vertex and relax its edges; with non-negative weights the shortest distances settle.",
    alternatives: [
      "BFS if weights are 1",
      "Floyd–Warshall for all pairs",
      "Bellman–Ford if there are negative edges",
    ],
  },
  bisect: {
    title: "Locate the broken release with binary search",
    pattern: "Binary search",
    problem:
      "It is known that a certain version onwards broke. Testing versions one by one takes time proportional to the number of releases.",
    constraints: [
      "There is monotonicity: working → broken",
      "Each test is expensive",
      "Versions are numerically comparable",
    ],
    why: "Test the midpoint between a working and a broken version and halve the side that contains the broken version.",
    alternatives: [
      "Test linearly (when there are few versions)",
      "Narrow down the offending change from metadata",
    ],
  },
  rooms: {
    title: "How few meeting rooms are enough?",
    pattern: "Greedy intervals",
    problem:
      "There are many meeting start and end times. Find the minimum number of rooms needed to hold all of them without overlap.",
    constraints: [
      "Intervals are half-open",
      "An end and a start at the same time can be swapped",
      "Ignore travel time between meetings",
    ],
    why: "The number of rooms needed equals the maximum number of simultaneously overlapping intervals, found by adding +1/-1 events in time order.",
    alternatives: [
      "Pack into a min-heap of end times (also produces an assignment)",
      "Sort by start time and search for a free room",
    ],
  },
};

/** English labels for the evidence notes, keyed by case id. */
export const EVIDENCE_EN: Record<string, string> = {
  "hash-join": "PostgreSQL hash join (official documentation)",
  "rate-limit": "Cloudflare rate-limiting rules (time-window checks)",
  "moving-average": "A typical monitoring dashboard design",
  "job-queue": "A typical job-scheduler design",
  "build-order": "GNU Make's dependency-based execution order (official manual)",
  "related-groups": "Fraud detection and merging duplicate accounts",
  "booking-overlap": "Double-booking checks in a calendar",
  lru: "Redis maxmemory-policy allkeys-lru (official documentation)",
  bloom: "Bloom filters in LevelDB SSTables (implementation docs)",
  "consistent-hash": "Amazon Dynamo paper (consistent hashing for distribution)",
  "range-max": "OSPF SPF computation (RFC 2328)",
  "prefix-sum": "Dashboard range aggregation",
  routing: "Sales and traffic aggregation",
  bisect: "git bisect (official documentation)",
  rooms: "Booking allocation for meeting and exam rooms",
};

/** English version of the complexity note, keyed by case id. */
export const CASES_COMPLEXITY_EN: Record<string, string> = {
  "hash-join": "O(n + m) (build the index + match)",
  "rate-limit": "O(n) (each record enters and leaves once)",
  "moving-average": "O(n) (each element once)",
  "job-queue": "O(n log n) (n inserts + n extractions)",
  "build-order": "O(V + E)",
  "related-groups": "O((n + m) α(n))",
  "booking-overlap": "O(n log n) (sorting the events)",
  lru: "O(1) per operation",
  bloom: "O(k) per query (k = number of hashes)",
  "consistent-hash": "O(log n) per key (binary search on the ring)",
  "range-max": "O(log n) per update and query",
  "prefix-sum": "O(n) preprocessing + O(1) per query",
  routing: "O((V + E) log V) (with a heap)",
  bisect: "O(log n)",
  rooms: "O(n log n)",
};
