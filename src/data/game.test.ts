import { describe, expect, it } from 'vitest';
import {
  GAME_RULES,
  GAME_STORAGE_KEY,
  buildGameDeck,
  buildGameQuestions,
  emptyGameStore,
  loadGameStore,
  multiplierFor,
  parseGameStore,
  rankForScore,
  recordGameResult,
  saveGameStore,
  scoreForAnswer,
  timeLimitFor,
} from './game';

describe('クイズゲームのデータ層', () => {
  it('解法選択 15 問と計算量 26 問をまとめて 41 問を作る', () => {
    const ja = buildGameQuestions(false);
    const en = buildGameQuestions(true);
    expect(ja).toHaveLength(41);
    expect(en).toHaveLength(41);
    expect(ja[0].id).toMatch(/^selection:/);
    expect(ja[15].id).toMatch(/^complexity:/);
    for (const question of ja) {
      expect(question.options.length).toBeGreaterThanOrEqual(2);
      expect(question.answers.length).toBeGreaterThanOrEqual(1);
      for (const answer of question.answers) {
        expect(answer).toBeGreaterThanOrEqual(0);
        expect(answer).toBeLessThan(question.options.length);
      }
    }
  });

  it('コンボ倍率は 1 から始まり上限で頭打ちになる', () => {
    expect(multiplierFor(0)).toBe(1);
    expect(multiplierFor(1)).toBe(1);
    expect(multiplierFor(2)).toBeCloseTo(1.25);
    expect(multiplierFor(3)).toBeCloseTo(1.5);
    expect(multiplierFor(100)).toBe(GAME_RULES.maxMultiplier);
  });

  it('正解スコアは残り時間ボーナスとコンボ倍率が乗る', () => {
    const full = scoreForAnswer(true, GAME_RULES.baseTimeMs, GAME_RULES.baseTimeMs, 1);
    expect(full).toBe(GAME_RULES.basePoints + GAME_RULES.maxSpeedBonus);
    const half = scoreForAnswer(true, GAME_RULES.baseTimeMs / 2, GAME_RULES.baseTimeMs, 1);
    expect(half).toBe(GAME_RULES.basePoints + GAME_RULES.maxSpeedBonus / 2);
    expect(scoreForAnswer(false, GAME_RULES.baseTimeMs, 1000, 5)).toBe(0);
    expect(scoreForAnswer(true, GAME_RULES.baseTimeMs, GAME_RULES.baseTimeMs, 2)).toBe(
      Math.round((GAME_RULES.basePoints + GAME_RULES.maxSpeedBonus) * 1.25),
    );
  });

  it('制限時間は正解数に応じて短くなり下限で止まる', () => {
    expect(timeLimitFor(0)).toBe(GAME_RULES.baseTimeMs);
    expect(timeLimitFor(1)).toBe(GAME_RULES.baseTimeMs);
    expect(timeLimitFor(2)).toBe(GAME_RULES.baseTimeMs - GAME_RULES.timeStepMs);
    expect(timeLimitFor(1000)).toBe(GAME_RULES.minTimeMs);
  });

  it('称号はスコアのしきい値で上がる', () => {
    expect(rankForScore(0)).toBe(0);
    expect(rankForScore(1500)).toBe(1);
    expect(rankForScore(99999)).toBe(4);
  });

  it('同じ seed なら同じ順序のデッキを作る', () => {
    const questions = buildGameQuestions(false);
    const a = buildGameDeck(questions, 42).map((q) => q.id);
    const b = buildGameDeck(questions, 42).map((q) => q.id);
    const c = buildGameDeck(questions, 43).map((q) => q.id);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(a).toHaveLength(questions.length * 2);
  });

  it('保存値は壊れていても安全に読み、ハイスコアと最高コンボを更新する', () => {
    expect(parseGameStore(null)).toEqual(emptyGameStore());
    expect(parseGameStore('{')).toEqual(emptyGameStore());
    expect(parseGameStore('{"highScore":-5,"bestCombo":"x","plays":3}')).toEqual({
      version: 1,
      highScore: 0,
      bestCombo: 0,
      plays: 3,
    });
    expect(recordGameResult(emptyGameStore(), { score: 800, bestCombo: 4 })).toEqual({
      version: 1,
      highScore: 800,
      bestCombo: 4,
      plays: 1,
    });
    expect(recordGameResult({ version: 1, highScore: 900, bestCombo: 6, plays: 2 }, { score: 300, bestCombo: 2 })).toEqual({
      version: 1,
      highScore: 900,
      bestCombo: 6,
      plays: 3,
    });

    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
    };
    saveGameStore(storage, { version: 1, highScore: 1200, bestCombo: 5, plays: 7 });
    expect(memory.get(GAME_STORAGE_KEY)).toContain('"highScore":1200');
    expect(loadGameStore(storage).highScore).toBe(1200);
  });
});
