import { useMemo, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../engine/lesson';
import { LESSONS, LESSON_BY_ID } from '../lessons';
import {
  RELATION_DESCRIPTION,
  RELATION_LABEL,
  RELATIONS,
  neighborsOf,
  type RelationType,
} from '../data/map';
import { useProgress } from '../hooks/useProgress';

const TYPE_ORDER: RelationType[] = ['prerequisite', 'application', 'alternative', 'similar'];

const TYPE_COLOR: Record<RelationType, string> = {
  prerequisite: 'var(--tone-active)',
  application: 'var(--tone-done)',
  alternative: 'var(--tone-compare)',
  similar: 'var(--tone-muted)',
};

const NODE_W = 148;
const NODE_H = 20;
const COL_W = 188;
const ROW_H = 26;
const HEADER_H = 34;
const PAD = 16;

function layout() {
  const columns = CATEGORIES.map((category) => ({
    category,
    lessons: LESSONS.filter((lesson) => lesson.category === category.id),
  }));
  const rows = Math.max(...columns.map((column) => column.lessons.length), 1);
  const positions = new Map<string, { x: number; y: number }>();
  columns.forEach((column, columnIndex) => {
    const x = PAD + columnIndex * COL_W;
    column.lessons.forEach((lesson, rowIndex) => {
      positions.set(lesson.id, { x, y: HEADER_H + rowIndex * ROW_H });
    });
  });
  return {
    columns,
    positions,
    width: PAD * 2 + columns.length * COL_W,
    height: HEADER_H + rows * ROW_H + PAD * 2,
  };
}

export function MapPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [types, setTypes] = useState<RelationType[]>(TYPE_ORDER);
  const { seen } = useProgress();

  const { columns, positions, width, height } = useMemo(() => layout(), []);

  const matched = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return new Set<string>();
    return new Set(
      LESSONS.filter(
        (lesson) =>
          lesson.title.toLowerCase().includes(needle) ||
          lesson.pattern.toLowerCase().includes(needle) ||
          lesson.tags.some((tag) => tag.toLowerCase().includes(needle)),
      ).map((lesson) => lesson.id),
    );
  }, [query]);

  const visible = (id: string): boolean => {
    const lesson = LESSON_BY_ID[id];
    if (!lesson) return false;
    if (category !== 'all' && lesson.category !== category) return false;
    return true;
  };

  const edges = RELATIONS.filter(
    (relation) =>
      types.includes(relation.type) && visible(relation.from) && visible(relation.to),
  );

  const focus = selected ? neighborsOf(selected) : [];
  const selectedLesson = selected ? LESSON_BY_ID[selected] : undefined;

  const toggleType = (type: RelationType) => {
    setTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    );
  };

  const onNodeKey = (id: string) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelected(id);
    }
  };

  const relationCount = (id: string) => edges.filter((edge) => edge.from === id || edge.to === id).length;

  return (
    <div className="shell">
      <header className="page-head">
        <h1>教材のつながり</h1>
        <p className="page-head__lead">
          教材を点、考え方の依存を線として並べた。線の種類は「どちらを先に読むか」「どちらへ応用するか」
          「同じ問題の別解か」を表す。点を選ぶと、その教材から辿れる関係だけが濃くなる。
        </p>
        <p className="page-head__meta">
          {LESSONS.length} 図版 · {RELATIONS.length} 本の関係 · 読了 {seen.length} 図版
        </p>
      </header>

      <section className="section" aria-labelledby="map-controls-heading">
        <div className="section__head">
          <h2 className="section__title" id="map-controls-heading">
            絞り込み
          </h2>
        </div>
        <div className="map-controls">
          <label className="map-control">
            <span>カテゴリ</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">すべて</option>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="map-control">
            <span>検索</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="教材名・パターン・タグ"
            />
          </label>
          <fieldset className="map-types">
            <legend>線の種類</legend>
            {TYPE_ORDER.map((type) => (
              <label key={type} className="map-type">
                <input
                  type="checkbox"
                  checked={types.includes(type)}
                  onChange={() => toggleType(type)}
                />
                <span className="map-type__swatch" style={{ background: TYPE_COLOR[type] }} />
                {RELATION_LABEL[type]}
              </label>
            ))}
          </fieldset>
        </div>
        <p className="chart-note">
          {RELATION_DESCRIPTION.prerequisite}。矢印の向きは「前提 → 使う側」「使う側 → 応用先」の順。
          類似は教材の関連リンクからも自動で補っている。
        </p>
      </section>

      <section className="section map-section" aria-labelledby="map-graph-heading">
        <div className="section__head">
          <h2 className="section__title" id="map-graph-heading">
            全体マップ
          </h2>
          {selectedLesson && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelected(null)}>
              選択を解除
            </button>
          )}
        </div>

        <div className="map-wrap">
          <svg
            className="map"
            viewBox={`0 0 ${width} ${height}`}
            role="group"
            aria-label="教材のつながりを表したマップ。点を選ぶと関係を表示します。"
            style={{ minWidth: Math.min(width, 1100) }}
          >
            {columns.map((column, columnIndex) => (
              <text
                key={column.category.id}
                x={PAD + columnIndex * COL_W}
                y={16}
                className="map__column-label"
              >
                {column.category.label}（{column.lessons.length}）
              </text>
            ))}

            {edges.map((edge) => {
              const from = positions.get(edge.from);
              const to = positions.get(edge.to);
              if (!from || !to) return null;
              const isFocus =
                selected !== null && (edge.from === selected || edge.to === selected);
              const midX = (from.x + to.x) / 2 + (to.x > from.x ? 12 : -12);
              const y1 = from.y + NODE_H / 2;
              const y2 = to.y + NODE_H / 2;
              return (
                <path
                  key={`${edge.from}-${edge.to}-${edge.type}`}
                  d={`M ${from.x + NODE_W / 2} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${to.x + NODE_W / 2} ${y2}`}
                  fill="none"
                  stroke={TYPE_COLOR[edge.type]}
                  strokeWidth={isFocus ? 1.8 : 0.7}
                  opacity={isFocus ? 0.9 : selected ? 0.08 : 0.18}
                />
              );
            })}

            {LESSONS.map((lesson) => {
              const position = positions.get(lesson.id);
              if (!position) return null;
              if (!visible(lesson.id)) return null;
              const isSelected = selected === lesson.id;
              const isMatch = matched.size > 0 && matched.has(lesson.id);
              const dim = matched.size > 0 && !isMatch;
              return (
                <g
                  key={lesson.id}
                  transform={`translate(${position.x}, ${position.y})`}
                  className="map__node"
                  role="button"
                  tabIndex={0}
                  aria-label={`${String(lesson.plate).padStart(3, '0')} ${lesson.title}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelected(lesson.id)}
                  onKeyDown={onNodeKey(lesson.id)}
                  opacity={dim ? 0.3 : 1}
                >
                  <rect
                    width={NODE_W}
                    height={NODE_H}
                    rx={4}
                    className={`map__node-box${isSelected ? ' map__node-box--selected' : ''}${
                      isMatch ? ' map__node-box--match' : ''
                    }${seen.includes(lesson.id) ? ' map__node-box--seen' : ''}`}
                  />
                  <text x={6} y={14} className="map__node-label">
                    {String(lesson.plate).padStart(3, '0')} {lesson.title.length > 14 ? `${lesson.title.slice(0, 14)}…` : lesson.title}
                  </text>
                  {relationCount(lesson.id) > 0 && (
                    <text x={NODE_W - 4} y={14} textAnchor="end" className="map__node-count">
                      {relationCount(lesson.id)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <ul className="map-mobile-list" aria-label="教材の一覧（関係つき）">
          {LESSONS.filter((lesson) => visible(lesson.id)).map((lesson) => (
            <li key={lesson.id}>
              <button
                type="button"
                className="map-mobile-item"
                aria-pressed={selected === lesson.id}
                onClick={() => setSelected(lesson.id)}
              >
                <span>
                  {String(lesson.plate).padStart(3, '0')} {lesson.title}
                </span>
                <span className="cell-note">関係 {relationCount(lesson.id)} 本</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="map-detail-heading">
        <div className="section__head">
          <h2 className="section__title" id="map-detail-heading">
            {selectedLesson ? '選んだ教材の関係' : '点を選ぶと関係を表示します'}
          </h2>
        </div>

        {selectedLesson ? (
          <div className="map-detail">
            <p className="map-detail__title">
              <Link to={`/lessons/${selectedLesson.id}`}>
                {String(selectedLesson.plate).padStart(3, '0')} {selectedLesson.title}
              </Link>
              {seen.includes(selectedLesson.id) && <span className="map-detail__seen">読了</span>}
            </p>
            {TYPE_ORDER.map((type) => {
              const items = focus.filter((item) => item.type === type);
              if (items.length === 0) return null;
              return (
                <div className="map-group" key={type}>
                  <h3>
                    <span className="map-type__swatch" style={{ background: TYPE_COLOR[type] }} />
                    {RELATION_LABEL[type]}
                  </h3>
                  <ul>
                    {items.map((item) => (
                      <li key={`${item.type}-${item.lesson.id}`}>
                        {item.direction === 'in' ? '← ' : '→ '}
                        <Link to={`/lessons/${item.lesson.id}`}>
                          {String(item.lesson.plate).padStart(3, '0')} {item.lesson.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {focus.length === 0 && <p className="chart-note">この教材には、まだ関係が登録されていません。</p>}
          </div>
        ) : (
          <p className="chart-note">
            マップの点、またはスマートフォンでは下の一覧から教材を選んでください。関係のない教材は表示されません。
          </p>
        )}
      </section>
    </div>
  );
}
