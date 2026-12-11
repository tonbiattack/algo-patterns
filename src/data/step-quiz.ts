import type { CategoryId, Lesson } from '../engine/lesson';
import { LESSONS } from '../lessons'
import { LESSON_EN } from '../i18n/lessons.en'

export type Locale = 'ja' | 'en'

function lessonTitleOf(lesson: Lesson, locale: Locale): string {
  return locale === 'en' ? LESSON_EN[lesson.id]?.title ?? lesson.title : lesson.title
}

function lessonSummaryOf(lesson: Lesson, locale: Locale): string {
  return locale === 'en' ? LESSON_EN[lesson.id]?.summary ?? lesson.summary : lesson.summary
}

function noteOf(lesson: Lesson, note: string, locale: Locale): string {
  return locale === 'en' ? LESSON_EN[lesson.id]?.steps?.[note] ?? note : note
};


export type StepQuestionKind = 'next-line' | 'var-change' | 'final-output' | 'step-count';

export interface StepQuestion {
  id: string;
  lessonId: string;
  lessonTitle: string;
  category: CategoryId;
  kind: StepQuestionKind;
  prompt: string;
  /** 設問の基準になるステップ（0 始まり） */
  stepIndex: number;
  choices: string[];
  answer: number;
  explanation: string;
  /** 答え合わせ後に強調するステップ（0 始まり） */
  revealStep: number;
}

export const STEP_KIND_LABEL: Record<StepQuestionKind, string> = {
  'next-line': '次の行',
  'var-change': '変数の更新',
  'final-output': '最終出力',
  'step-count': '操作回数',
};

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

function shuffleWithSeed<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function unique(items: string[], exclude: string): string[] {
  return [...new Set(items)].filter((item) => item !== exclude && item.length > 0);
}

function lessonCandidates(category: CategoryId, minSteps: number, rng: () => number): Lesson[] {
  const pool = LESSONS.filter(
    (lesson) => lesson.category === category && lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput).steps.length >= minSteps,
  );
  return shuffleWithSeed(pool, rng);
}

function codeLine(code: string, line: number): string {
  return code.split('\n')[line - 1] ?? '';
}

function unitOf(count: number, locale: Locale): string {
  return locale === 'en' ? `${count} steps` : `${count} ステップ`
}

function nextLineQuestion(lesson: Lesson, rng: () => number, locale: Locale): StepQuestion | null {
  const trace = lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput);
  const candidates: number[] = [];
  for (let i = 0; i < trace.steps.length - 1; i += 1) {
    const cur = trace.steps[i].line;
    const next = trace.steps[i + 1].line;
    // 直後の行ではなく、分岐・ループの戻り・関数呼び出しだけを出題にする
    if (next !== cur + 1 && next !== cur) candidates.push(i);
  }
  if (candidates.length < 2) return null;
  const stepIndex = candidates[Math.floor(rng() * candidates.length)];
  const answerLine = trace.steps[stepIndex + 1].line;
  const otherLines = unique(
    trace.steps.map((step) => String(step.line)),
    String(answerLine),
  ).slice(0, 3);
  if (otherLines.length < 3) return null;
  const values = shuffleWithSeed([String(answerLine), ...otherLines], rng);
  const answer = values.indexOf(String(answerLine));
  return {
    id: `${lesson.id}-next-line-${stepIndex}`,
    lessonId: lesson.id,
    lessonTitle: lessonTitleOf(lesson, locale),
    category: lesson.category,
    kind: 'next-line',
    prompt: locale === 'en' ? 'Which line is highlighted in the next step?' : '次のステップで強調される行はどれですか？',
    stepIndex,
    choices: values.map((line) => {
      const excerpt = codeLine(lesson.code.ts, Number(line)).trim().slice(0, 34);
      if (locale === 'en') return excerpt ? `${line} (${excerpt})` : `${line}`;
      return `${line} 行目${excerpt ? `（${excerpt}）` : ''}`;
    }),
    answer,
    explanation:
      locale === 'en'
        ? `Go to line ${answerLine}. ${noteOf(lesson, trace.steps[stepIndex + 1].note, locale)}`
        : `${answerLine} 行目へ進みます。${trace.steps[stepIndex + 1].note}`,
    revealStep: stepIndex + 1,
  };
}

function varChangeQuestion(lesson: Lesson, rng: () => number, locale: Locale): StepQuestion | null {
  const trace = lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput);
  const candidates: number[] = [];
  for (let i = 1; i < trace.steps.length; i += 1) {
    const prev = new Map((trace.steps[i - 1].vars ?? []).map((v) => [v.name, String(v.value)]));
    const changed = (trace.steps[i].vars ?? []).filter((v) => prev.get(v.name) !== String(v.value));
    if (changed.length === 1) candidates.push(i);
  }
  if (candidates.length < 2) return null;
  const stepIndex = candidates[Math.floor(rng() * candidates.length)];
  const step = trace.steps[stepIndex];
  const prev = new Map((trace.steps[stepIndex - 1].vars ?? []).map((v) => [v.name, String(v.value)]));
  const changed = (step.vars ?? []).filter((v) => prev.get(v.name) !== String(v.value))[0];
  const others = unique(
    (step.vars ?? []).map((v) => v.name).concat([locale === 'en' ? 'none' : 'なし']),
    changed.name,
  ).slice(0, 3);
  if (others.length < 3) return null;
  const values = shuffleWithSeed([changed.name, ...others], rng);
  return {
    id: `${lesson.id}-var-${stepIndex}`,
    lessonId: lesson.id,
    lessonTitle: lessonTitleOf(lesson, locale),
    category: lesson.category,
    kind: 'var-change',
    prompt: locale === 'en' ? 'Which variable changed in this step?' : 'このステップで値が変わった変数はどれですか？',
    stepIndex,
    choices: values,
    answer: values.indexOf(changed.name),
    explanation:
      locale === 'en'
        ? `${changed.name} changed from ${prev.get(changed.name) ?? 'undefined'} to ${changed.value}. ${noteOf(lesson, step.note, locale)}`
        : `${changed.name} が ${prev.get(changed.name) ?? '未定義'} → ${changed.value} になりました。${step.note}`,
    revealStep: stepIndex,
  };
}

function finalOutputQuestion(lesson: Lesson, rng: () => number, locale: Locale): StepQuestion | null {
  const trace = lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput);
  if (!trace.output || trace.output.length > 40) return null;
  const siblings = LESSONS.filter((other) => other.category === lesson.category && other.id !== lesson.id);
  const distractors = unique(
    siblings.map((other) => other.run(other.presets[0]?.input ?? other.defaultInput).output),
    trace.output,
  ).slice(0, 3);
  if (distractors.length < 3) return null;
  const values = shuffleWithSeed([trace.output, ...distractors], rng);
  return {
    id: `${lesson.id}-output`,
    lessonId: lesson.id,
    lessonTitle: lessonTitleOf(lesson, locale),
    category: lesson.category,
    kind: 'final-output',
    prompt: locale === 'en' ? 'What is the final output of this lesson?' : 'この教材の最終出力はどれですか？',
    stepIndex: Math.max(0, trace.steps.length - 2),
    choices: values,
    answer: values.indexOf(trace.output),
    explanation:
      locale === 'en'
        ? `The final output is “${trace.output}”. ${lessonSummaryOf(lesson, locale)}`
        : `最終出力は「${trace.output}」です。${lesson.summary}`,
    revealStep: trace.steps.length - 1,
  };
}

function stepCountQuestion(lesson: Lesson, rng: () => number, locale: Locale): StepQuestion | null {
  const trace = lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput);
  const count = trace.steps.length;
  if (count < 5) return null;
  const variants = unique(
    [count - 1, count + 1, count - 2, count + 2].filter((n) => n > 0).map((n) => unitOf(n, locale)),
    unitOf(count, locale),
  ).slice(0, 3);
  if (variants.length < 3) return null;
  const values = shuffleWithSeed([unitOf(count, locale), ...variants], rng);
  return {
    id: `${lesson.id}-count`,
    lessonId: lesson.id,
    lessonTitle: lessonTitleOf(lesson, locale),
    category: lesson.category,
    kind: 'step-count',
    prompt: locale === 'en' ? 'How many steps does this lesson take?' : 'この教材のトレースは何ステップですか？',
    stepIndex: 0,
    choices: values,
    answer: values.indexOf(unitOf(count, locale)),
    explanation:
      locale === 'en'
        ? `With preset “${lesson.presets[0]?.label ?? 'default'}”, it takes ${unitOf(count, locale)}.`
        : `プリセット「${lesson.presets[0]?.label ?? '既定'}」では ${count} ステップです。`,
    revealStep: 0,
  };
}

const CATEGORY_ORDER: CategoryId[] = ['array-string', 'search-stack', 'graph-tree', 'dp-backtracking', 'bit', 'math'];

const ALL_KINDS: StepQuestionKind[] = ['next-line', 'final-output', 'var-change', 'step-count'];

const KIND_CYCLE: StepQuestionKind[][] = [
  ['next-line', 'final-output'],
  ['next-line', 'var-change'],
  ['final-output', 'step-count'],
  ['next-line', 'step-count'],
  ['var-change', 'final-output'],
  ['next-line', 'final-output'],
];

function makeQuestion(kind: StepQuestionKind, lesson: Lesson, rng: () => number, locale: Locale): StepQuestion | null {
  if (kind === 'next-line') return nextLineQuestion(lesson, rng, locale);
  if (kind === 'var-change') return varChangeQuestion(lesson, rng, locale);
  if (kind === 'final-output') return finalOutputQuestion(lesson, rng, locale);
  return stepCountQuestion(lesson, rng, locale);
}

/** seed から 6 カテゴリ × 2 問を決定的に作る。 */
export function buildStepQuestions(seed: number, locale: Locale = 'ja'): StepQuestion[] {
  const rng = mulberry32(seed);
  const questions: StepQuestion[] = [];
  CATEGORY_ORDER.forEach((category, index) => {
    const pool = lessonCandidates(category, 8, rng);
    const used = new Set<string>();
    for (const preferred of KIND_CYCLE[index]) {
      const kinds = [preferred, ...ALL_KINDS.filter((kind) => kind !== preferred)];
      outer: for (const kind of kinds) {
        for (const lesson of pool) {
          if (used.has(lesson.id)) continue;
          const question = makeQuestion(kind, lesson, rng, locale);
          if (question) {
            used.add(lesson.id);
            questions.push(question);
            break outer;
          }
        }
      }
    }
  });
  return questions;
}

export function questionKey(question: StepQuestion): string {
  return question.id;
}

