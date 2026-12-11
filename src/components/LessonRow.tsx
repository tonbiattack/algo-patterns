import { Link } from 'react-router-dom';
import { patternText } from '../i18n/patterns';
import type { Lesson } from '../engine/lesson';
import { DifficultyBadge } from './DifficultyBadge';
import { ArrowRight } from './icons';
import { estimateLessonMinutes } from '../data/study-plan';
import { useLocale } from '../i18n/useLocale';
import { lessonTranslation } from '../i18n/lessons.en';

/** 一覧の 1 行。ホームと図鑑で同じ見た目を使う。 */
export function LessonRow({ lesson, done = false }: { lesson: Lesson; done?: boolean }) {
  const { locale } = useLocale();
  const en = locale === 'en' ? lessonTranslation(lesson.id) : undefined;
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
        <span className="lesson-row__title">{en?.title ?? lesson.title}</span>
        <span className="lesson-row__summary">{en?.summary ?? lesson.summary}</span>
      </span>
      <span className="lesson-row__pattern">{patternText(lesson.pattern, Boolean(en))}</span>
      <span className="lesson-row__meta">
        <DifficultyBadge level={lesson.difficulty} />
        <span>{lesson.complexity.time}</span>
        <span className="lesson-row__estimate">{estimateLessonMinutes(lesson)} 分</span>
      </span>
      <span className="lesson-row__arrow" aria-hidden="true">
        <ArrowRight size={15} />
      </span>
    </Link>
  );
}
