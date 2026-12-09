import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { STATS } from './data/stats';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { LessonsPage } from './pages/LessonsPage';
import { QuizPage } from './pages/QuizPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { VerificationPage } from './pages/VerificationPage';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lessons" element={<LessonsPage />} />
        <Route path="/lessons/:id" element={<LessonPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/verification" element={<VerificationPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('画面の組み立て', () => {
  it('ホームに図版への導線が出る', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('解き方を');
    expect(screen.getAllByRole('link', { name: /この図版を開く/ }).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /最初の数枚/ })).toBeInTheDocument();
  });

  it('図鑑を検索で絞り込める', () => {
    renderAt('/lessons');
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'トポロジカル' } });
    expect(screen.getByText(/^[1-9]\d* \/ \d+$/)).toBeInTheDocument();
    fireEvent.change(search, { target: { value: '存在しない教材' } });
    expect(screen.getByText(/条件に合う図版がありません/)).toBeInTheDocument();
  });

  it('教材ページで入力とコードと本文が出る', () => {
    renderAt('/lessons/two-sum');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('2 数の和');
    expect(screen.getByRole('textbox', { name: /入力/ })).toHaveValue('2, 7, 11, 15 | 9');
    expect(screen.getByRole('tab', { name: 'Python' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /問題/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /境界値テスト/ })).toBeInTheDocument();
  });

  it('クイズは選択すると判定と次へが出る', () => {
    renderAt('/quiz');
    const options = screen
      .getAllByRole('button')
      .filter((button) => button.className.includes('quiz-option'));
    expect(options.length).toBeGreaterThan(1);
    fireEvent.click(options[0]);
    expect(screen.getByRole('button', { name: /次の問題/ })).toBeInTheDocument();
  });

  it('ロードマップは 6 段階を出す', () => {
    renderAt('/roadmap');
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(6);
    expect(screen.getAllByText(/読了/).length).toBeGreaterThan(0);
  });

  it('検証ページは検証方法と図版ごとの状態を出す', () => {
    renderAt('/verification');
    expect(screen.getByRole('heading', { name: '検証について' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '4 つのゲート' })).toBeInTheDocument();
    expect(screen.getAllByText('実行照合済み').length).toBeGreaterThan(0);
    if (STATS.execExcludedCount > 0) {
      // 対象外が残っているときは、理由つきの一覧を出す
      expect(screen.getAllByText('境界値のみ').length).toBeGreaterThan(0);
      expect(
        screen.getByText(new RegExp(`実行照合の対象外になっている ${STATS.execExcludedCount} 図版`)),
      ).toBeInTheDocument();
    } else {
      // 全図版が実行照合の対象なら、空の対象外セクションは出さない
      expect(screen.queryByText(/実行照合の対象外になっている/)).not.toBeInTheDocument();
    }
  });

  it('App は共通レイアウト付きで描画される', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'アルゴリズム図鑑 ホーム' })).toBeInTheDocument();
  });
});

