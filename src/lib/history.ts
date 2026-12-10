import {
  loadReviewStore,
  parseReviewStore,
  saveReviewStore,
  type ReviewCard,
  type ReviewStore,
} from '../data/review';
import {
  EMPTY_PROGRESS,
  readProgress,
  writeProgress,
  type ProgressState,
  type QuizAttempt,
} from '../hooks/useProgress';

/** 学習履歴ファイルのスキーマ版。互換性を壊す変更のときだけ上げる。 */
export const HISTORY_SCHEMA_VERSION = 1;

/** 読み込むファイルの上限（バイト）。これを超えるファイルは拒否する。 */
export const HISTORY_MAX_BYTES = 2_000_000;

export interface HistoryBundle {
  schemaVersion: number;
  app: 'algo-patterns';
  exportedAt: string;
  progress: ProgressState;
  review: ReviewStore;
}

export type LessonTitleLookup = (lessonId: string) => { title: string; category: string } | undefined;

export interface ImportPreview {
  bundle?: HistoryBundle;
  errors: string[];
  warnings: string[];
  counts: { seen: number; cards: number; quizzes: number };
  duplicates: number;
}

function byteLength(text: string) {
  return new TextEncoder().encode(text).length;
}

function latest(a: string, b: string) {
  return a > b ? a : b;
}

function combineCards(current: ReviewCard, incoming: ReviewCard): ReviewCard {
  const newer = current.lastAt >= incoming.lastAt ? current : incoming;
  return {
    questionId: current.questionId,
    lessonId: current.lessonId || incoming.lessonId,
    category: newer.category || current.category,
    variant: newer.variant || current.variant,
    attempts: Math.max(current.attempts, incoming.attempts),
    correct: Math.max(current.correct, incoming.correct),
    streak: Math.max(current.streak, incoming.streak),
    lastAt: latest(current.lastAt, incoming.lastAt),
    due: latest(current.due, incoming.due),
  };
}

/** ブラウザの保存領域から、現在の学習履歴をまとめる。 */
export function collectHistory(storage: Storage, now: Date = new Date()): HistoryBundle {
  return {
    schemaVersion: HISTORY_SCHEMA_VERSION,
    app: 'algo-patterns',
    exportedAt: now.toISOString(),
    progress: readProgress(storage),
    review: loadReviewStore(storage),
  };
}

export function toJson(bundle: HistoryBundle): string {
  return `${JSON.stringify(bundle, null, 2)}\n`;
}

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** 復習カードを 1 行 1 カードの CSV にする（分析用）。 */
export function toCsv(bundle: HistoryBundle, lookup?: LessonTitleLookup): string {
  const header = [
    'lesson_id',
    'title',
    'category',
    'question_id',
    'variant',
    'attempts',
    'correct',
    'accuracy',
    'streak',
    'last_at',
    'due',
  ];
  const rows = Object.values(bundle.review.cards)
    .sort((a, b) => a.lessonId.localeCompare(b.lessonId) || a.questionId.localeCompare(b.questionId))
    .map((card) => {
      const meta = lookup?.(card.lessonId);
      const accuracy = card.attempts > 0 ? Math.round((card.correct / card.attempts) * 100) : 0;
      return [
        card.lessonId,
        meta?.title ?? '',
        meta?.category ?? card.category,
        card.questionId,
        card.variant,
        card.attempts,
        card.correct,
        `${accuracy}%`,
        card.streak,
        card.lastAt,
        card.due,
      ]
        .map(csvCell)
        .join(',');
    });
  return `${header.join(',')}\n${rows.join('\n')}${rows.length ? '\n' : ''}`;
}

/** 人が読み、AI にも渡しやすい Markdown の要約。 */
export function toMarkdown(bundle: HistoryBundle, lookup?: LessonTitleLookup, now: Date = new Date()): string {
  const cards = Object.values(bundle.review.cards);
  const due = cards
    .filter((card) => card.due <= now.toISOString())
    .sort((a, b) => a.due.localeCompare(b.due));
  const weak = Object.values(
    cards.reduce<Record<string, { category: string; attempts: number; correct: number }>>((acc, card) => {
      const key = card.category;
      acc[key] = acc[key] ?? { category: key, attempts: 0, correct: 0 };
      acc[key].attempts += card.attempts;
      acc[key].correct += card.correct;
      return acc;
    }, {}),
  )
    .filter((row) => row.attempts > 0 && row.correct / row.attempts < 0.8)
    .sort((a, b) => a.correct / a.attempts - b.correct / b.attempts)
    .slice(0, 6);

  const lines = [
    '# 学習履歴（アルゴリズム図鑑）',
    '',
    `- 出力: ${bundle.exportedAt}`,
    `- 学習済みの図版: ${bundle.progress.seen.length}`,
    `- 復習カード: ${cards.length}`,
    `- クイズの記録: ${Object.keys(bundle.progress.quizzes).length}`,
    '',
    '## 苦手分野（正答率 80% 未満）',
    '',
  ];
  if (weak.length === 0) lines.push('該当なし。');
  else {
    lines.push('| カテゴリ | 正答率 | 回答 |', '| --- | --- | --- |');
    for (const row of weak) {
      lines.push(`| ${row.category} | ${Math.round((row.correct / row.attempts) * 100)}% | ${row.attempts} |`);
    }
  }
  lines.push('', '## 復習予定（期限が来ている順）', '');
  if (due.length === 0) lines.push('該当なし。');
  else {
    lines.push('| 図版 | カテゴリ | 連続正解 | 期限 |', '| --- | --- | --- | --- |');
    for (const card of due.slice(0, 20)) {
      const title = lookup?.(card.lessonId)?.title ?? card.lessonId;
      lines.push(`| ${title} | ${card.category} | ${card.streak} | ${card.due.slice(0, 10)} |`);
    }
  }
  lines.push('', '学習履歴には個人情報を含みません。', '');
  return lines.join('\n');
}

/** 出力ファイル名（日付入り）。 */
export function historyFileName(extension: 'json' | 'csv' | 'md', now: Date = new Date()): string {
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return `algo-patterns-history-${stamp}.${extension}`;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** インポートする JSON を検証し、件数と重複を返す（保存はしない）。 */
export function parseHistory(text: string): ImportPreview {
  const errors: string[] = [];
  const warnings: string[] = [];
  const empty = { seen: 0, cards: 0, quizzes: 0 };

  if (byteLength(text) > HISTORY_MAX_BYTES) {
    return { errors: ['ファイルが大きすぎます（上限 2MB）。'], warnings, counts: empty, duplicates: 0 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { errors: ['JSON として読み込めませんでした。'], warnings, counts: empty, duplicates: 0 };
  }
  const root = asRecord(parsed);
  if (!root) return { errors: ['学習履歴の形式ではありません。'], warnings, counts: empty, duplicates: 0 };

  const version = Number(root.schemaVersion ?? root.version ?? 0);
  if (version > HISTORY_SCHEMA_VERSION) {
    return {
      errors: [`このファイルは新しい形式（v${version}）です。アプリを更新してください。`],
      warnings,
      counts: empty,
      duplicates: 0,
    };
  }
  if (version === 0) warnings.push('旧形式の学習履歴を読み込みます。');

  // progress
  const progress: ProgressState = { ...EMPTY_PROGRESS, seen: [], quizzes: {} };
  if (root.progress !== undefined) {
    const raw = asRecord(root.progress);
    if (!raw) errors.push('progress の形式が正しくありません。');
    else {
      const seen = raw.seen;
      if (seen !== undefined && (!Array.isArray(seen) || seen.some((id) => typeof id !== 'string'))) {
        errors.push('学習済みの教材 ID の形式が正しくありません。');
      } else {
        progress.seen = [...new Set((seen as string[] | undefined) ?? [])];
      }
      const quizzes = raw.quizzes;
      const cleanQuizzes: Record<string, QuizAttempt> = {};
      if (quizzes !== undefined) {
        const record = asRecord(quizzes);
        if (!record) errors.push('クイズの記録の形式が正しくありません。');
        else {
          for (const [key, value] of Object.entries(record)) {
            const attempt = asRecord(value);
            if (!attempt || !Number.isFinite(Number(attempt.correct)) || !Number.isFinite(Number(attempt.total))) {
              errors.push(`クイズの記録（${key}）の形式が正しくありません。`);
              continue;
            }
            cleanQuizzes[key] = {
              correct: Number(attempt.correct),
              total: Number(attempt.total),
              at: typeof attempt.at === 'string' ? attempt.at : new Date(0).toISOString(),
            };
          }
        }
      }
      progress.quizzes = cleanQuizzes;
    }
  }

  // review: {version, cards} / 旧形式 {id: card} / 無し。
  // parseReviewStore は questionId で上書きするため、1 件ずつ正規化して重複を数える。
  const incomingCards: ReviewCard[] = [];
  if (root.review !== undefined) {
    const record = asRecord(root.review);
    if (!record) errors.push('復習カードの形式が正しくありません。');
    else {
      const rawCards = 'cards' in record ? asRecord(record.cards) : record;
      if (!rawCards) errors.push('復習カードの形式が正しくありません。');
      else {
        for (const [key, value] of Object.entries(rawCards)) {
          const normalized = parseReviewStore(JSON.stringify({ version: 1, cards: { [key]: value } }));
          const card = Object.values(normalized.cards)[0];
          if (card) incomingCards.push(card);
          else warnings.push('読み込めない復習カードがあったため、飛ばしました。');
        }
      }
    }
  }

  let duplicates = 0;
  const cards: Record<string, ReviewCard> = {};
  for (const card of incomingCards) {
    if (cards[card.questionId]) {
      duplicates += 1;
      cards[card.questionId] = combineCards(cards[card.questionId], card);
    } else {
      cards[card.questionId] = card;
    }
  }

  const counts = {
    seen: progress.seen.length,
    cards: Object.keys(cards).length,
    quizzes: Object.keys(progress.quizzes).length,
  };
  if (errors.length > 0) return { errors, warnings, counts, duplicates };

  return {
    bundle: {
      schemaVersion: HISTORY_SCHEMA_VERSION,
      app: 'algo-patterns',
      exportedAt: typeof root.exportedAt === 'string' ? root.exportedAt : new Date().toISOString(),
      progress,
      review: { version: 1, cards },
    },
    errors,
    warnings,
    counts,
    duplicates,
  };
}

/** 2 つの履歴を統合する（既存を消さない）。 */
export function mergeHistory(current: HistoryBundle, incoming: HistoryBundle): HistoryBundle {
  const seen = [...new Set([...current.progress.seen, ...incoming.progress.seen])];
  const quizzes: Record<string, QuizAttempt> = { ...current.progress.quizzes };
  for (const [key, attempt] of Object.entries(incoming.progress.quizzes)) {
    const existing = quizzes[key];
    if (!existing || attempt.at >= existing.at) quizzes[key] = attempt;
  }
  const cards: Record<string, ReviewCard> = {};
  for (const card of Object.values(current.review.cards)) cards[card.questionId] = card;
  for (const card of Object.values(incoming.review.cards)) {
    cards[card.questionId] = cards[card.questionId]
      ? combineCards(cards[card.questionId], card)
      : card;
  }
  return {
    schemaVersion: HISTORY_SCHEMA_VERSION,
    app: 'algo-patterns',
    exportedAt: new Date().toISOString(),
    progress: { seen, quizzes },
    review: { version: 1, cards },
  };
}

/** 検証済みの履歴を保存領域へ書き込む。mode は 'merge'（既定）か 'replace'。 */
export function applyHistory(
  storage: Storage,
  bundle: HistoryBundle,
  mode: 'merge' | 'replace' = 'merge',
): HistoryBundle {
  const current = collectHistory(storage);
  const next = mode === 'replace' ? bundle : mergeHistory(current, bundle);
  writeProgress(storage, next.progress);
  saveReviewStore(storage, next.review);
  return next;
}

