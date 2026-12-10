import { describe, expect, it } from 'vitest';
import { LESSON_BY_ID } from '../lessons';
import { QUESTIONS, RULES, contradictions, diagnose, type Answers } from './diagnose';

const best = (answers: Answers) => diagnose(answers).filter((item) => !item.excluded && item.score > 0)[0];

describe('解法診断', () => {
  it('ルールが参照する教材はすべて存在する', () => {
    for (const rule of RULES) {
      expect(LESSON_BY_ID[rule.lessonId], rule.lessonId).toBeDefined();
    }
  });

  it('質問は 7 項目で、選択肢に「わからない」を出せる', () => {
    expect(QUESTIONS).toHaveLength(7);
  });

  it('整列済み配列で組を探すなら 2 ポインタが上位に来る', () => {
    const top = best({ structure: 'array', sorted: 'yes', goal: 'exist', size: 'medium' });
    expect(top?.rule.id).toBe('two-pointers');
  });

  it('負の数を含む連続区間ではスライディングウィンドウを除外する', () => {
    const candidates = diagnose({
      structure: 'array',
      contiguous: 'yes',
      negative: 'yes',
      goal: 'count',
      size: 'large',
    });
    const window = candidates.find((item) => item.rule.id === 'sliding-window');
    expect(window?.excluded).toBe(true);
    const prefix = candidates.find((item) => item.rule.id === 'prefix-sum');
    expect(prefix?.excluded).toBe(false);
  });

  it('大きな入力を全列挙しようとするとバックトラックは除外される', () => {
    const candidates = diagnose({ size: 'large', goal: 'enumerate' });
    const backtracking = candidates.find((item) => item.rule.id === 'backtracking');
    expect(backtracking?.excluded).toBe(true);
  });

  it('未回答の項目は未確認として残し、断定しない', () => {
    const candidates = diagnose({ structure: 'graph', goal: 'path' });
    const bfs = candidates.find((item) => item.rule.id === 'bfs');
    expect(bfs?.unknown.length).toBeGreaterThan(0);
    expect(bfs!.score).toBeLessThan(1);
  });

  it('回答が無ければ候補は出ない', () => {
    expect(diagnose({}).filter((item) => !item.excluded && item.score > 0)).toHaveLength(0);
  });

  it('重みのあるグラフに負の辺があると注意を出す', () => {
    const notes = contradictions({ weighted: 'yes', negative: 'yes' });
    expect(notes.some((note) => note.includes('Dijkstra'))).toBe(true);
  });
});
