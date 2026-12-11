import { DIFFICULTY_LABEL, type Difficulty } from '../engine/lesson';
import { useLocale } from '../i18n/useLocale';

const EN_LABEL: Record<Difficulty, string> = {
  basic: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export function DifficultyBadge({ level }: { level: Difficulty }) {
  const { locale } = useLocale();
  return (
    <span className="diff" data-level={level}>
      {locale === 'en' ? EN_LABEL[level] : DIFFICULTY_LABEL[level]}
    </span>
  );
}
