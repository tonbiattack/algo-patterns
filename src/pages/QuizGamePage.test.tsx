import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QuizGamePage } from './QuizGamePage';
import { GAME_RULES, GAME_STORAGE_KEY } from '../data/game';

function renderGame(path = '/quiz/game?seed=1') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/quiz/game" element={<QuizGamePage />} />
        <Route path="/quiz" element={<p>quiz</p>} />
        <Route path="/lessons" element={<p>atlas</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

function startGame() {
  renderGame();
  fireEvent.click(screen.getByRole('button', { name: /ゲームを始める/ }));
}

describe('クイズゲーム画面', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('開始前はルールと開始ボタンを出す', () => {
    renderGame();
    expect(screen.getByRole('heading', { name: 'アルゴリズム・ラッシュ' })).toBeInTheDocument();
    expect(screen.getByText('ライフは 3。不正解か時間切れで 1 つ減り、0 で終了。')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ゲームを始める/ })).toBeInTheDocument();
  });

  it('開始すると HUD が出て、時間切れでライフが減る', async () => {
    startGame();
    expect(screen.getByText('スコア')).toBeInTheDocument();
    expect(screen.getByLabelText('ライフ: 3')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(GAME_RULES.baseTimeMs);
    });

    expect(screen.getByText(/時間切れ/)).toBeInTheDocument();
    expect(screen.getByLabelText('ライフ: 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /次の問題へ/ })).toBeInTheDocument();
  });

  it('時間切れから次へ進むと制限時間は戻る', async () => {
    startGame();
    await act(async () => {
      vi.advanceTimersByTime(GAME_RULES.baseTimeMs);
    });
    fireEvent.click(screen.getByRole('button', { name: /次の問題へ/ }));
    expect(screen.getByText(/残り時間 15\.0s/)).toBeInTheDocument();
  });

  it('ゲームをやめると結果画面になり、挑戦回数が保存される', () => {
    startGame();
    fireEvent.click(screen.getByRole('button', { name: 'やめて結果を見る' }));
    expect(screen.getByRole('heading', { name: '結果' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'もう一度挑戦' })).toBeInTheDocument();
    const store = JSON.parse(localStorage.getItem(GAME_STORAGE_KEY) ?? '{}');
    expect(store.plays).toBe(1);
  });

  it('Enter キーで開始できる', () => {
    renderGame();
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByText('スコア')).toBeInTheDocument();
  });
});
