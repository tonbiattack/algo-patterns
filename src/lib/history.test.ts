import { describe, expect, it } from 'vitest';
import { REVIEW_STORAGE_KEY } from '../data/review';
import { PROGRESS_STORAGE_KEY } from '../hooks/useProgress';
import {
  applyHistory,
  collectHistory,
  HISTORY_MAX_BYTES,
  historyFileName,
  mergeHistory,
  parseHistory,
  toCsv,
  toJson,
  toMarkdown,
  type HistoryBundle,
} from './history';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    clear: () => map.clear(),
    key: (index: number) => [...map.keys()][index] ?? null,
    get length() {
      return map.size;
    },
    dump: () => map,
  };
}

const now = new Date('2026-12-11T00:00:00.000Z');

function seed(storage: ReturnType<typeof memoryStorage>) {
  storage.setItem(
    PROGRESS_STORAGE_KEY,
    JSON.stringify({ seen: ['two-sum', 'binary-search'], quizzes: { binary_search: { correct: 1, total: 2, at: '2026-12-01T00:00:00Z' } } }),
  );
  storage.setItem(
    REVIEW_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      cards: {
        a: {
          questionId: 'two-sum#1',
          lessonId: 'two-sum',
          category: '配列・文字列',
          variant: 'hash',
          attempts: 4,
          correct: 3,
          streak: 1,
          lastAt: '2026-12-10T00:00:00Z',
          due: '2026-12-11T00:00:00Z',
        },
      },
    }),
  );
}

describe('学習履歴の出力・インポート（#31）', () => {
  it('出力 → 読み込み → 保存で情報を保つ', () => {
    const source = memoryStorage();
    seed(source);
    const bundle = collectHistory(source as unknown as Storage, now);
    const text = toJson(bundle);
    const preview = parseHistory(text);
    expect(preview.errors).toEqual([]);
    expect(preview.counts).toEqual({ seen: 2, cards: 1, quizzes: 1 });
    const target = memoryStorage();
    applyHistory(target as unknown as Storage, preview.bundle!, 'replace');
    const restored = collectHistory(target as unknown as Storage, now);
    expect(restored.progress.seen).toEqual(['two-sum', 'binary-search']);
    expect(restored.review.cards['two-sum#1'].attempts).toBe(4);
    expect(restored.progress.quizzes.binary_search.total).toBe(2);
  });

  it('壊れた JSON・巨大ファイル・未来の版を拒否する', () => {
    expect(parseHistory('{oops').errors[0]).toContain('JSON');
    expect(parseHistory('x'.repeat(HISTORY_MAX_BYTES + 1)).errors[0]).toContain('大きすぎ');
    const future = parseHistory(JSON.stringify({ schemaVersion: 99, progress: {}, review: {} }));
    expect(future.errors[0]).toContain('新しい形式');
    expect(future.bundle).toBeUndefined();
  });

  it('旧形式（version なし・review が id マップ）を移行する', () => {
    const legacy = JSON.stringify({
      progress: { seen: ['lca'] },
      review: {
        c1: {
          questionId: 'lca#basic',
          lessonId: 'lca',
          category: 'グラフ',
          variant: 'basic',
          attempts: 2,
          correct: 1,
          streak: 0,
          lastAt: '2026-12-01T00:00:00Z',
          due: '2026-12-02T00:00:00Z',
        },
      },
    });
    const preview = parseHistory(legacy);
    expect(preview.errors).toEqual([]);
    expect(preview.warnings.join(' ')).toContain('旧形式');
    expect(preview.bundle?.review.cards['lca#basic'].lessonId).toBe('lca');
  });

  it('同じ questionId の重複を統合し、件数を数える', () => {
    const base = {
      questionId: 'q',
      lessonId: 'two-sum',
      category: '配列',
      variant: 'a',
      attempts: 2,
      correct: 1,
      streak: 0,
      lastAt: '2026-12-01T00:00:00Z',
      due: '2026-12-02T00:00:00Z',
    };
    const text = JSON.stringify({
      schemaVersion: 1,
      progress: { seen: [], quizzes: {} },
      review: {
        cards: {
          a: base,
          b: { ...base, attempts: 5, correct: 4, lastAt: '2026-12-05T00:00:00Z', due: '2026-12-09T00:00:00Z' },
        },
      },
    });
    const preview = parseHistory(text);
    expect(preview.duplicates).toBe(1);
    expect(preview.counts.cards).toBe(1);
    expect(preview.bundle?.review.cards.q.attempts).toBe(5);
    expect(preview.bundle?.review.cards.q.due).toBe('2026-12-09T00:00:00Z');
  });

  it('merge は既存を消さず、replace は置き換える', () => {
    const current = collectHistory(memoryStorage() as unknown as Storage, now);
    current.progress.seen = ['old'];
    current.review.cards.old = {
      questionId: 'old#1',
      lessonId: 'old',
      category: 'x',
      variant: '',
      attempts: 1,
      correct: 0,
      streak: 0,
      lastAt: now.toISOString(),
      due: now.toISOString(),
    };
    const incoming: HistoryBundle = {
      ...current,
      progress: { seen: ['new'], quizzes: {} },
      review: { version: 1, cards: { 'new#1': { ...current.review.cards.old, questionId: 'new#1', lessonId: 'new' } } },
    };
    const merged = mergeHistory(current, incoming);
    expect(merged.progress.seen.sort()).toEqual(['new', 'old']);
    expect(Object.keys(merged.review.cards).sort()).toEqual(['new#1', 'old#1']);
  });

  it('CSV は 1 行 1 カードで、引用符をエスケープする', () => {
    const storage = memoryStorage();
    seed(storage);
    const bundle = collectHistory(storage as unknown as Storage, now);
    bundle.review.cards['two-sum#1'].category = '配列,"文字列"';
    const csv = toCsv(bundle, (id) => (id === 'two-sum' ? { title: '2 数の和', category: '配列,"文字列"' } : undefined));
    const lines = csv.trim().split('\n');
    expect(lines[0]).toContain('lesson_id,title,category');
    expect(lines[1]).toContain('2 数の和');
    expect(lines[1]).toContain('"配列,""文字列"""');
    expect(lines[1]).toContain('75%');
  });

  it('Markdown は苦手分野と復習予定をまとめ、個人情報を含めないと明記する', () => {
    const storage = memoryStorage();
    seed(storage);
    const bundle = collectHistory(storage as unknown as Storage, new Date('2026-12-12T00:00:00Z'));
    bundle.review.cards['two-sum#1'].attempts = 10;
    bundle.review.cards['two-sum#1'].correct = 4;
    const markdown = toMarkdown(bundle, (id) => ({ title: id === 'two-sum' ? '2 数の和' : id, category: '配列' }), new Date('2026-12-12T00:00:00Z'));
    expect(markdown).toContain('# 学習履歴');
    expect(markdown).toContain('| 配列・文字列 | 40% | 10 |');
    expect(markdown).toContain('2 数の和');
    expect(markdown).toContain('個人情報を含みません');
  });

  it('ファイル名に日付を入れる', () => {
    expect(historyFileName('json', new Date('2026-01-02T00:00:00Z'))).toBe('algo-patterns-history-2026-01-02.json');
  });
});
