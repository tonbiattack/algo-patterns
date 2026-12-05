import { DIFFICULTY_LABEL, type Difficulty } from '../engine/lesson';

export function DifficultyBadge({ level }: { level: Difficulty }) {
  return (
    <span className="diff" data-level={level}>
      {DIFFICULTY_LABEL[level]}
    </span>
  );
}
