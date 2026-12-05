import { useMemo, useState } from 'react';
import {
  CATEGORIES,
  DIFFICULTY_LABEL,
  DIFFICULTY_ORDER,
  sortLessons,
  type CategoryId,
  type Difficulty,
} from '../engine/lesson';
import { LESSONS } from '../lessons';
import { useProgress } from '../hooks/useProgress';
import { LessonRow } from '../components/LessonRow';
import { Search } from '../components/icons';

type DifficultyFilter = Difficulty | 'all';
type CategoryFilter = CategoryId | 'all';

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, ' ');
}

export function LessonsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const { seen } = useProgress();

  const visible = useMemo(() => {
    const needle = normalize(query.trim());
    return sortLessons(
      LESSONS.filter((lesson) => {
        if (category !== 'all' && lesson.category !== category) return false;
        if (difficulty !== 'all' && lesson.difficulty !== difficulty) return false;
        if (!needle) return true;
        const haystack = normalize(
          [lesson.title, lesson.pattern, lesson.summary, ...lesson.tags].join(' '),
        );
        return haystack.includes(needle);
      }),
    );
  }, [category, difficulty, query]);

  const counts = useMemo(() => {
    const map = new Map<CategoryId, number>();
    LESSONS.forEach((lesson) => map.set(lesson.category, (map.get(lesson.category) ?? 0) + 1));
    return map;
  }, []);

  const clear = () => {
    setQuery('');
    setCategory('all');
    setDifficulty('all');
  };

  return (
    <div className="shell">
      <header className="page-head">
        <p className="eyebrow">Plates · 全図版</p>
        <h1>アルゴリズム図鑑</h1>
        <p className="page-head__lead">
          頻出パターンを、入力から結果までの一手ずつを図で確かめられる形にした。カテゴリ・難易度・
          キーワードで絞り込み、気になる図版から開いてほしい。
        </p>
        <p className="page-head__meta">
          <b>{LESSONS.length}</b> 図版を収録
        </p>
      </header>

      <div className="filterbar">
        <div className="filter-row">
          <label className="search">
            <Search size={15} />
            <span className="visually-hidden">教材を検索</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="例: 区間、二分探索、部分配列、O(n log n)"
            />
          </label>
          <span className="filterbar__count" aria-live="polite">
            {visible.length} / {LESSONS.length}
          </span>
        </div>

        <div className="filter-row">
          <button
            type="button"
            className="chip"
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
          >
            すべて
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={category === item.id}
              onClick={() => setCategory(category === item.id ? 'all' : item.id)}
            >
              {item.label}
              <span className="chip__count">{counts.get(item.id) ?? 0}</span>
            </button>
          ))}

          <div className="seg" role="group" aria-label="難易度で絞り込む">
            <button
              type="button"
              aria-pressed={difficulty === 'all'}
              onClick={() => setDifficulty('all')}
            >
              全難易度
            </button>
            {DIFFICULTY_ORDER.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={difficulty === level}
                onClick={() => setDifficulty(difficulty === level ? 'all' : level)}
              >
                {DIFFICULTY_LABEL[level]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="lesson-list">
          {visible.map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} done={seen.includes(lesson.id)} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p>条件に合う図版がありません。キーワードを短くするか、絞り込みを解除してください。</p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>
            絞り込みを解除
          </button>
        </div>
      )}
    </div>
  );
}
