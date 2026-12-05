import { Link } from 'react-router-dom';
import type { Lesson } from '../engine/lesson';
import { DifficultyBadge } from './DifficultyBadge';
import { ArrowRight } from './icons';

/** 一覧の 1 行。ホームと図鑑で同じ見た目を使う。 */
export function LessonRow({ lesson, done = false }: { lesson: Lesson; done?: boolean }) {
  return (
    <Link to={`/lessons/${lesson.id}`} className="lesson-row">
      <span className="lesson-row__plate">
        {String(lesson.plate).padStart(3, '0')}
        {done ? (
          <span className="lesson-row__done" title="読了">
            ✓
          </span>
        ) : null}
      </span>
      <span className="lesson-row__body">
        <span className="lesson-row__title">{lesson.title}</span>
        <span className="lesson-row__summary">{lesson.summary}</span>
      </span>
      <span className="lesson-row__pattern">{lesson.pattern}</span>
      <span className="lesson-row__meta">
        <DifficultyBadge level={lesson.difficulty} />
        <span>{lesson.complexity.time}</span>
      </span>
      <span className="lesson-row__arrow" aria-hidden="true">
        <ArrowRight size={15} />
      </span>
    </Link>
  );
}
