import { LESSONS } from '../lessons';
import { NC_PROBLEMS } from './neetcode';
import { STATS } from './stats';
import { EXEC_EXCLUDED_REASONS, EXEC_RUN_COUNT, EXEC_VERIFIED_IDS } from './verification';

describe('検証データ', () => {
  it('実行照合の対象は実在する教材だけを指す', () => {
    const ids = new Set(LESSONS.map((lesson) => lesson.id));
    expect(EXEC_VERIFIED_IDS.every((id) => ids.has(id))).toBe(true);
    expect(new Set(EXEC_VERIFIED_IDS).size).toBe(EXEC_VERIFIED_IDS.length);
  });

  it('対象外の理由は、対象外の教材すべてに付いている', () => {
    const excluded = LESSONS.filter((lesson) => !EXEC_VERIFIED_IDS.includes(lesson.id)).map((lesson) => lesson.id);
    expect(Object.keys(EXEC_EXCLUDED_REASONS).sort()).toEqual(excluded.sort());
    expect(excluded.every((id) => EXEC_EXCLUDED_REASONS[id].length > 0)).toBe(true);
  });

  it('サイトの数値は実データと一致する', () => {
    const verifiedIds = new Set(EXEC_VERIFIED_IDS);
    const execCases = LESSONS.filter((lesson) => verifiedIds.has(lesson.id)).reduce(
      (sum, lesson) => sum + lesson.cases.length,
      0,
    );
    expect(STATS.lessonCount).toBe(LESSONS.length);
    expect(STATS.caseCount).toBe(LESSONS.reduce((sum, lesson) => sum + lesson.cases.length, 0));
    expect(STATS.execVerifiedCount + STATS.execExcludedCount).toBe(STATS.lessonCount);
    // 教材ごとに対応している言語数が違うため、2〜3 言語の範囲で一致することを確かめる。
    expect(STATS.execRunCount).toBe(EXEC_RUN_COUNT);
    expect(STATS.execRunCount).toBeGreaterThanOrEqual(execCases * 2);
    expect(STATS.execRunCount).toBeLessThanOrEqual(execCases * 3);
    expect(STATS.ncProblemCount).toBe(NC_PROBLEMS.length);
  });
});

