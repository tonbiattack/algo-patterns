import { CATEGORIES, LANG_LABEL } from '../engine/lesson';
import { LESSONS } from '../lessons';
import { EXEC_VERIFIED } from './verification';
import { NC_PROBLEMS } from './neetcode';

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const execTargets = LESSONS.filter((lesson) => EXEC_VERIFIED.has(lesson.id));
const execCaseCount = sum(execTargets.map((lesson) => lesson.cases.length));

/**
 * サイトに出す数値。README の統計ブロックと同じ値になるよう、
 * `npm run stats`（scripts/sync-stats.mts）が src/data/verification.ts を生成し、
 * ここでは実データから数え直す。
 */
export const STATS = {
  lessonCount: LESSONS.length,
  categoryCount: CATEGORIES.length,
  languageCount: Object.keys(LANG_LABEL).length,
  caseCount: sum(LESSONS.map((lesson) => lesson.cases.length)),
  presetCount: sum(LESSONS.map((lesson) => lesson.presets.length)),
  execVerifiedCount: execTargets.length,
  execRunCount: execCaseCount * Object.keys(LANG_LABEL).length,
  execExcludedCount: LESSONS.length - execTargets.length,
  ncProblemCount: NC_PROBLEMS.length,
} as const;
