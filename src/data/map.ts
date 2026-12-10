/**
 * 教材どうしの関係。
 *
 * 関係は「教材を読む順序」ではなく、考えるときの依存関係を表す。
 *  - prerequisite: こちらを先に知っていると理解しやすい（→ が前提）
 *  - application: こちらの考え方を応用した教材（→ が応用先）
 *  - alternative: 同じ問題を別の方法で解く（相互に置き換え可能）
 *  - similar: 考え方が近い（教材の related からも自動で補う）
 */
import { LESSONS } from '../lessons';
import type { Lesson } from '../engine/lesson';

export type RelationType = 'prerequisite' | 'application' | 'alternative' | 'similar';

export interface Relation {
  from: string;
  to: string;
  type: RelationType;
}

export const RELATION_LABEL: Record<RelationType, string> = {
  prerequisite: '前提',
  application: '応用',
  alternative: '代替',
  similar: '類似',
};

export const RELATION_DESCRIPTION: Record<RelationType, string> = {
  prerequisite: '先に読むと理解しやすい（矢印の先が前提）',
  application: 'この考え方を別の問題に使う',
  alternative: '同じ問題を別の方法で解く',
  similar: '発想が近い・並べて読むとよい',
};

const CURATED: Relation[] = [
  // 前提
  { from: 'binary-search-answer', to: 'binary-search-bound', type: 'prerequisite' },
  { from: 'sliding-window-max', to: 'max-sum-fixed-window', type: 'prerequisite' },
  { from: 'minimum-window-substring', to: 'anagram-window', type: 'prerequisite' },
  { from: 'tree-level-order', to: 'tree-dfs', type: 'prerequisite' },
  { from: 'tree-dp-mis', to: 'tree-dfs', type: 'prerequisite' },
  { from: 'union-find', to: 'tree-dfs', type: 'prerequisite' },
  { from: 'dijkstra', to: 'multi-source-bfs', type: 'prerequisite' },
  { from: 'floyd-warshall', to: 'dijkstra', type: 'prerequisite' },
  { from: 'kruskal', to: 'union-find', type: 'prerequisite' },
  { from: 'bellman-ford', to: 'dijkstra', type: 'prerequisite' },
  { from: 'segment-tree', to: 'fenwick-tree', type: 'prerequisite' },
  { from: 'subsets-ii', to: 'subsets', type: 'prerequisite' },
  { from: 'combination-sum-ii', to: 'combination-sum', type: 'prerequisite' },
  { from: 'word-search-ii', to: 'word-search', type: 'prerequisite' },
  { from: 'bitmask-dp-tsp', to: 'bitmask-subsets', type: 'prerequisite' },
  { from: 'prefix-sum-2d', to: 'range-sum-query', type: 'prerequisite' },
  { from: 'subarray-sum-k', to: 'range-sum-query', type: 'prerequisite' },

  // 応用
  { from: 'two-sum', to: '3sum', type: 'application' },
  { from: 'range-sum-query', to: 'subarray-sum-k', type: 'application' },
  { from: 'subsets', to: 'combination-sum', type: 'application' },
  { from: 'combination-sum', to: 'combination-sum-ii', type: 'application' },
  { from: 'tree-dfs', to: 'binary-tree-maximum-path-sum', type: 'application' },
  { from: 'interval-scheduling', to: 'merge-intervals', type: 'application' },
  { from: 'union-find', to: 'kruskal', type: 'application' },
  { from: 'dijkstra', to: 'floyd-warshall', type: 'application' },
  { from: 'multi-source-bfs', to: 'topological-sort', type: 'application' },
  { from: 'anagram-window', to: 'minimum-window-substring', type: 'application' },
  { from: 'bitmask-subsets', to: 'bitmask-dp-tsp', type: 'application' },

  // 代替
  { from: 'binary-search-bound', to: 'ternary-search', type: 'alternative' },
  { from: 'multi-source-bfs', to: 'iterative-dfs', type: 'alternative' },
  { from: 'dijkstra', to: 'bellman-ford', type: 'alternative' },
  { from: 'union-find', to: 'iterative-dfs', type: 'alternative' },
  { from: 'max-sum-fixed-window', to: 'range-sum-query', type: 'alternative' },
  { from: 'quickselect-kth', to: 'top-k-frequent', type: 'alternative' },
  { from: 'subsets', to: 'permutations', type: 'alternative' },
  { from: 'two-sum', to: 'two-sum-sorted', type: 'alternative' },
];

/** `related` から「類似」を補う。両方向の重複は 1 本に畳む。 */
function relatedEdges(lessons: Lesson[]): Relation[] {
  const seen = new Set<string>();
  const edges: Relation[] = [];
  for (const lesson of lessons) {
    for (const target of lesson.related ?? []) {
      if (target === lesson.id) continue;
      const key = [lesson.id, target].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: lesson.id, to: target, type: 'similar' });
    }
  }
  return edges;
}

export const RELATIONS: Relation[] = [...CURATED, ...relatedEdges(LESSONS)];

/** 教材 id → 関係（自分を from または to に含むもの）。 */
export const RELATIONS_BY_LESSON: Map<string, Relation[]> = new Map();
for (const relation of RELATIONS) {
  for (const id of [relation.from, relation.to]) {
    const list = RELATIONS_BY_LESSON.get(id) ?? [];
    list.push(relation);
    RELATIONS_BY_LESSON.set(id, list);
  }
}

export interface Neighbor {
  lesson: Lesson;
  type: RelationType;
  direction: 'out' | 'in';
}

/** ある教材の関係先を、種別ごとに返す。 */
export function neighborsOf(id: string): Neighbor[] {
  const result: Neighbor[] = [];
  for (const relation of RELATIONS_BY_LESSON.get(id) ?? []) {
    const otherId = relation.from === id ? relation.to : relation.from;
    const lesson = LESSONS.find((item) => item.id === otherId);
    if (!lesson) continue;
    result.push({
      lesson,
      type: relation.type,
      direction: relation.from === id ? 'out' : 'in',
    });
  }
  return result.sort((a, b) => a.lesson.plate - b.lesson.plate);
}

/** 関係の本数（凡例・テストで使う）。 */
export const RELATION_COUNTS: Record<RelationType, number> = {
  prerequisite: RELATIONS.filter((r) => r.type === 'prerequisite').length,
  application: RELATIONS.filter((r) => r.type === 'application').length,
  alternative: RELATIONS.filter((r) => r.type === 'alternative').length,
  similar: RELATIONS.filter((r) => r.type === 'similar').length,
};

/** 参照先の教材が存在しない関係を返す（教材の削除・改名の検出用）。 */
export function missingRelationTargets(relations: Relation[] = RELATIONS): string[] {
  const issues: string[] = [];
  for (const relation of relations) {
    for (const id of [relation.from, relation.to]) {
      if (!LESSONS.some((lesson) => lesson.id === id)) {
        issues.push(`${relation.from} → ${relation.to}（${id} が見つかりません）`);
      }
    }
  }
  return issues;
}

/**
 * 「先に読む」依存（前提・応用）の循環を検出する。循環があると学習順の提案が止まる。
 * 返すのは循環に含まれる教材 id の一覧。
 */
export function dependencyCycles(
  relations: Relation[] = RELATIONS,
  nodes: string[] = LESSONS.map((lesson) => lesson.id),
): string[] {
  const adjacency = new Map<string, string[]>();
  for (const node of nodes) adjacency.set(node, []);
  for (const relation of relations) {
    if (relation.type !== 'prerequisite' && relation.type !== 'application') continue;
    adjacency.get(relation.from)?.push(relation.to);
  }
  const visiting = new Set<string>();
  const done = new Set<string>();
  const cycle = new Set<string>();
  const visit = (node: string, stack: string[]) => {
    if (done.has(node)) return;
    const index = stack.indexOf(node);
    if (index >= 0) {
      for (const id of stack.slice(index)) cycle.add(id);
      return;
    }
    visiting.add(node);
    for (const next of adjacency.get(node) ?? []) visit(next, [...stack, node]);
    visiting.delete(node);
    done.add(node);
  };
  for (const node of nodes) if (!done.has(node)) visit(node, []);
  return [...cycle].sort();
}
