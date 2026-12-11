import type { CategoryId, Lang } from '../engine/lesson';
import { LESSONS } from '../lessons'
import type { Locale } from '../i18n'
import { LESSON_EN } from '../i18n/lessons.en'

function noteOf(lessonId: string, note: string, locale: Locale): string {
  return locale === 'en' ? LESSON_EN[lessonId]?.steps?.[note] ?? note : note
};

export interface FillQuestion {
  id: string;
  lessonId: string;
  lessonTitle: string;
  pattern: string;
  category: CategoryId;
  language: Lang;
  /** 空欄を含むコード（表示用、行番号は 1 始まり） */
  code: string;
  blankLine: number;
  prompt: string;
  choices: string[];
  /** 正解になり得る選択肢の index（等価な書き方を許す） */
  correct: number[];
  explanation: string;
  /** 空欄の行が最初に現れるステップ（0 始まり） */
  stepIndex: number;
}

export const LANGUAGE_LABEL: Record<Lang, string> = { ts: 'TypeScript', python: 'Python', go: 'Go' };

const CATEGORY_ORDER: CategoryId[] = ['array-string', 'search-stack', 'graph-tree', 'dp-backtracking', 'bit', 'math'];
const LANGUAGE_CYCLE: Lang[][] = [
  ['ts', 'python', 'go', 'ts'],
  ['python', 'ts', 'go', 'ts'],
  ['go', 'ts', 'python', 'ts'],
  ['ts', 'go', 'python', 'ts'],
  ['python', 'go', 'ts', 'ts'],
  ['go', 'python', 'ts', 'ts'],
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** コメント・括弧だけの行・短すぎる行は空欄にしない。 */
function usableLine(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 8) return false;
  if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('/*')) return false;
  if (/^[{}()[\];,]+$/.test(trimmed)) return false;
  if (trimmed === 'end' || trimmed === 'return' || trimmed === 'break' || trimmed === 'continue') return false;
  return true;
}

/** 等価な書き方（空白・比較の左右入れ替え）を吸収する。 */
export function equivalentForms(line: string): string[] {
  const base = line.replace(/\s+/g, '').replace(/;$/, '');
  const forms = new Set([base]);
  const comparison = base.match(/^([A-Za-z_$][\w$.[\]]*)(===|!==|<=|>=|<|>)([A-Za-z_$][\w$.[\]]*)$/);
  if (comparison) {
    const [, left, op, right] = comparison;
    const flipped: Record<string, string> = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '===': '===', '!==': '!==' };
    forms.add(`${right}${flipped[op]}${left}`);
  }
  return [...forms];
}

function intersects(a: string[], b: string[]): boolean {
  return a.some((value) => b.includes(value));
}

export function buildFillQuestions(seed: number, locale: Locale = 'ja'): FillQuestion[] {
  const rng = mulberry32(seed);
  const questions: FillQuestion[] = [];

  for (const [categoryIndex, category] of CATEGORY_ORDER.entries()) {
    const languages = LANGUAGE_CYCLE[categoryIndex];
    const pool = shuffle(
      LESSONS.filter((lesson) => lesson.category === category),
      rng,
    );
    const lessonsWithTrace = pool.map((lesson) => ({
      lesson,
      trace: lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput),
    }));
    let produced = 0;
    for (const language of languages) {
      if (produced >= 3) break;
      for (const { lesson, trace } of lessonsWithTrace) {
        if (produced >= 3) break;
        const lines = lesson.code[language].split('\n');
        const candidateSteps = trace.steps
          .map((step, index) => ({ step, index }))
          .filter(({ step }) => step.line >= 1 && step.line <= lines.length && usableLine(lines[step.line - 1]));
        if (candidateSteps.length < 4) continue;
        const picked = candidateSteps[Math.floor(rng() * candidateSteps.length)];
        const answerText = lines[picked.step.line - 1].trim();
        // 同じ教材の別の行から紛らわしい候補を集める
        const otherLines = shuffle(
          lines
            .map((line, index) => ({ line: line.trim(), index }))
            .filter(({ line, index }) => index + 1 !== picked.step.line && usableLine(line) && line !== answerText),
          rng,
        )
          .filter(({ line }, index, array) => array.findIndex((item) => item.line === line) === index)
          .slice(0, 3)
          .map(({ line }) => line);
        if (otherLines.length < 3) continue;
        const values = shuffle([answerText, ...otherLines], rng);
        const correct = values
          .map((value, index) => ({ value, index }))
          .filter(({ value }) => intersects(equivalentForms(value), equivalentForms(answerText)))
          .map(({ index }) => index);
        if (correct.length === 0) continue;
        questions.push({
          id: `${lesson.id}-fill-${language}-${picked.step.line}`,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          pattern: lesson.pattern,
          category,
          language,
          code: lesson.code[language],
          blankLine: picked.step.line,
          prompt: locale === 'en' ? 'Which line goes in the blank?' : '空欄に入る行はどれですか？',
          choices: values,
          correct,
          explanation:
            locale === 'en'
              ? `“${answerText}” goes here. ${noteOf(lesson.id, picked.step.note, locale)}`
              : `「${answerText}」が入ります。${picked.step.note}。${lesson.insight}`,
          stepIndex: picked.index,
        });
        produced += 1;
      }
    }
  }

  // 20 問に満たなければ、先頭カテゴリから追加する
  const extras = shuffle(LESSONS, rng).filter((lesson) => lesson.category === 'array-string' || lesson.category === 'dp-backtracking');
  for (const lesson of extras) {
    if (questions.length >= 20) break;
    if (questions.some((question) => question.lessonId === lesson.id)) continue;
    const language: Lang = 'ts';
    const lines = lesson.code[language].split('\n');
    const trace = lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput);
    const candidate = trace.steps.find((step) => usableLine(lines[step.line - 1] ?? ''));
    if (!candidate) continue;
    const answerText = lines[candidate.line - 1].trim();
    const others = shuffle(lines.map((line) => line.trim()).filter((line) => usableLine(line) && line !== answerText), rng)
      .filter((line, index, array) => array.indexOf(line) === index)
      .slice(0, 3);
    if (others.length < 3) continue;
    const values = shuffle([answerText, ...others], rng);
    questions.push({
      id: `${lesson.id}-fill-extra`,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      pattern: lesson.pattern,
      category: lesson.category,
      language,
      code: lesson.code[language],
      blankLine: candidate.line,
      prompt: '空欄に入る行はどれですか？',
      choices: values,
      correct: values
        .map((value, index) => ({ value, index }))
        .filter(({ value }) => intersects(equivalentForms(value), equivalentForms(answerText)))
        .map(({ index }) => index),
      explanation: `「${answerText}」が入ります。${candidate.note}`,
      stepIndex: trace.steps.indexOf(candidate),
    });
  }

  return questions.slice(0, 24);
}



