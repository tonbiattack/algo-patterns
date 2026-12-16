import type { Lesson } from '../engine/lesson';
import type { Trace } from '../engine/types';

export type RunResult = { trace?: Trace; error?: string };

/** 教材の `run` を安全に呼ぶ。入力エラーは例外にせず文字列で返す。 */
export function safeRun(lesson: Lesson, raw: string): RunResult {
  try {
    return { trace: lesson.run(raw) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : '入力の解析に失敗しました。' };
  }
}
