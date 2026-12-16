import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { ArrowRight, Search } from '../components/icons';
import { useLocale } from '../i18n/useLocale';
import { CATEGORY_EN, DIFFICULTY_EN } from '../i18n/categories';
import { patternText } from '../i18n/patterns';

type DifficultyFilter = Difficulty | 'all';
type CategoryFilter = CategoryId | 'all';

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, ' ');
}

export function LessonsPage() {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const { seen } = useProgress();

  const visible = useMemo(() => {
    const needle = normalize(query.trim());
    return sortLessons(
      LESSONS.filter((lesson) => {
        if (category !== 'all' && lesson.category !== category) return false;
        if (difficulty !== 'all' && lesson.difficulty !== difficulty) return false;
        if (!needle) return true;
        const haystack = normalize(
          [lesson.title, lesson.pattern, patternText(lesson.pattern, true), lesson.summary, ...lesson.tags].join(' '),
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

  const toggleSelected = (id: string) => {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const params = new URLSearchParams();
  if (category !== 'all') params.set('category', category);
  if (difficulty !== 'all') params.set('difficulty', difficulty);
  if (query.trim()) params.set('q', query.trim());
  const filterQuery = params.toString();
  const slideshowHref = `/slideshow?scope=${filterQuery ? 'filtered' : 'all'}${filterQuery ? `&${filterQuery}` : ''}`;
  const selectedHref = `/slideshow?scope=custom&ids=${selected.map(encodeURIComponent).join(',')}`;

  return (
    <div className="shell">
      {locale === "en" ? <p className="i18n-notice">{t("home.notice")}</p> : null}
      <header className="page-head">
        <h1>{t("lessons.title")}</h1>
        <p className="page-head__lead">{t("lessons.lead")}</p>
        <p className="page-head__meta">
          <b>{LESSONS.length}</b> {t("lessons.count")}
        </p>
        <p className="page-head__actions">
          <Link className="btn btn--sm" to={slideshowHref}>
            {t("slideshow.startFiltered")} <ArrowRight size={15} />
          </Link>
          <Link className="btn btn--ghost btn--sm" to="/slideshow?scope=all">
            {t("slideshow.startAll")}
          </Link>
        </p>
      </header>

      <div className="filterbar">
        <div className="filter-row">
          <label className="search">
            <Search size={15} />
            <span className="visually-hidden">{t("lessons.search")}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("lessons.search")}
              aria-label={t("lessons.searchLabel")}
            />
          </label>
          <span className="filterbar__count" aria-live="polite">
            {visible.length} / {LESSONS.length}
          </span>
          <button
            type="button"
            className="chip"
            aria-pressed={selectMode}
            onClick={() => {
              setSelectMode((value) => !value);
              setSelected([]);
            }}
          >
            {t("slideshow.select")}
          </button>
        </div>

        <div className="filter-row">
          <button
            type="button"
            className="chip"
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
          >
            {locale === 'en' ? 'All' : 'すべて'}
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={category === item.id}
              onClick={() => setCategory(category === item.id ? 'all' : item.id)}
            >
              {locale === 'en' ? CATEGORY_EN[item.id] ?? item.label : item.label}
              <span className="chip__count">{counts.get(item.id) ?? 0}</span>
            </button>
          ))}

          <div className="seg" role="group" aria-label={locale === 'en' ? 'Filter by difficulty' : '難易度で絞り込む'}>
            <button
              type="button"
              aria-pressed={difficulty === 'all'}
              onClick={() => setDifficulty('all')}
            >
              {locale === 'en' ? 'All levels' : '全難易度'}
            </button>
            {DIFFICULTY_ORDER.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={difficulty === level}
                onClick={() => setDifficulty(difficulty === level ? 'all' : level)}
              >
                {locale === 'en' ? DIFFICULTY_EN[level] : DIFFICULTY_LABEL[level]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectMode ? (
        <div className="selection-bar">
          <span className="selection-bar__count">
            {t("slideshow.selectedCount")} {selected.length}
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setSelected(visible.map((lesson) => lesson.id))}
          >
            {t("slideshow.selectAll")}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setSelected([])}
          >
            {t("slideshow.clearSelection")}
          </button>
          {selected.length > 0 ? (
            <Link className="btn btn--sm" to={selectedHref}>
              {t("slideshow.startSelected")}
            </Link>
          ) : (
            <span className="selection-bar__count">{t("slideshow.selectHint")}</span>
          )}
        </div>
      ) : null}

      {visible.length > 0 ? (
        <div className="lesson-list">
          {visible.map((lesson) =>
            selectMode ? (
              <div className="lesson-row-select" key={lesson.id}>
                <button
                  type="button"
                  className="lesson-row-select__toggle"
                  role="checkbox"
                  aria-checked={selected.includes(lesson.id)}
                  aria-label={`${t("slideshow.select")} ${lesson.title}`}
                  onClick={() => toggleSelected(lesson.id)}
                >
                  {selected.includes(lesson.id) ? '✓' : '○'}
                </button>
                <LessonRow lesson={lesson} done={seen.includes(lesson.id)} />
              </div>
            ) : (
              <LessonRow key={lesson.id} lesson={lesson} done={seen.includes(lesson.id)} />
            ),
          )}
        </div>
      ) : (
        <div className="empty">
          <p>{t("lessons.empty")}</p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>
            {locale === 'en' ? 'Clear filters' : '絞り込みを解除'}
          </button>
        </div>
      )}
    </div>
  );
}
