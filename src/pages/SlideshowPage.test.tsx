import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SlideshowPage } from './SlideshowPage';
import {
  DEFAULT_SLIDESHOW_CONFIG,
  SLIDESHOW_STORAGE_KEY,
  type SlideshowConfig,
  type SlideshowSaved,
} from '../data/slideshow';
import { PROGRESS_STORAGE_KEY } from '../hooks/useProgress';

function saveConfig(patch: Partial<SlideshowConfig> = {}, extra: Partial<SlideshowSaved> = {}) {
  const saved: SlideshowSaved = {
    version: 1,
    config: { ...DEFAULT_SLIDESHOW_CONFIG, readSeconds: 5, ...patch },
    round: 1,
    ...extra,
  };
  window.localStorage.setItem(SLIDESHOW_STORAGE_KEY, JSON.stringify(saved));
}

function renderSlideshow(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/slideshow" element={<SlideshowPage />} />
        <Route path="/lessons" element={<div>lessons page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function position() {
  return document.querySelector('.slideshow__position')?.textContent ?? '';
}

describe('SlideshowPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    delete document.documentElement.dataset.slideshow;
    window.history.replaceState(null, '', '/');
  });

  it('対象が空なら空状態を表示する', () => {
    renderSlideshow('/slideshow?scope=custom&ids=missing');
    expect(screen.getByText('対象の教材がありません。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '図鑑へ戻る' })).toHaveAttribute('href', '/lessons');
  });

  it('1 教材を自動で進め、1 周のみで終了する（学習完了には記録しない）', () => {
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'once', readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    expect(screen.getByText('概要')).toBeInTheDocument();
    for (let i = 0; i < 80 && !screen.queryByText('スライドショーが終了しました'); i += 1) {
      advance(5000);
    }
    expect(screen.getByText('スライドショーが終了しました')).toBeInTheDocument();
    const progress = JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY) ?? '{}') as {
      seen?: string[];
    };
    expect(progress.seen ?? []).toEqual([]);
  });

  it('無限ループで最後の教材から先頭へ戻る', () => {
    saveConfig({ source: 'custom', ids: ['two-sum', 'valid-anagram'], loop: 'infinite', readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum,valid-anagram');
    expect(position()).toContain('1 / 2');
    for (let i = 0; i < 120 && !position().includes('2 / 2'); i += 1) advance(5000);
    expect(position()).toContain('2 / 2');
    for (let i = 0; i < 120 && !(position().includes('1 / 2') && position().includes('周回 2')); i += 1) {
      advance(5000);
    }
    expect(position()).toContain('1 / 2');
    expect(position()).toContain('周回 2');
  });

  it('指定回数の周回で終了し、最初から再生し直せる', () => {
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'count', count: 2, readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    for (let i = 0; i < 160 && !screen.queryByText('スライドショーが終了しました'); i += 1) {
      advance(5000);
    }
    expect(screen.getByText('スライドショーが終了しました')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '最初から' }));
    expect(position()).toContain('1 / 1');
    expect(position()).toContain('周回 1');
  });

  it('一時停止と再開ができる（ボタンと Space）', () => {
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'once', readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    fireEvent.click(screen.getByRole('button', { name: '一時停止' }));
    advance(20000);
    expect(screen.getByText('概要')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再生' }));
    advance(5000);
    expect(screen.queryByText('概要')).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: ' ' });
    const before = position();
    advance(20000);
    expect(position()).toBe(before);
  });

  it('左右キーで教材を移動し Esc で図鑑へ戻る', () => {
    saveConfig({ source: 'custom', ids: ['two-sum', 'valid-anagram'], loop: 'infinite', readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum,valid-anagram');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(position()).toContain('2 / 2');
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(position()).toContain('1 / 2');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByText('lessons page')).toBeInTheDocument();
  });

  it('設定と再生位置を保存して再開する', () => {
    saveConfig(
      {
        source: 'custom',
        ids: ['two-sum'],
        loop: 'count',
        count: 2,
        readSeconds: 30,
        codeSpeed: 2,
        order: 'shuffle',
        variants: true,
        repeatCurrent: true,
        wakeLock: false,
      },
      { lessonId: 'two-sum', round: 2 },
    );
    const first = renderSlideshow('/slideshow');
    expect(position()).toContain('周回 2');
    fireEvent.click(screen.getByRole('button', { name: '設定' }));
    const selects = screen.getAllByRole('combobox');
    expect(selects[0]).toHaveValue('30');
    expect(selects[1]).toHaveValue('2');
    expect(selects[2]).toHaveValue('count');
    expect(screen.getByRole('spinbutton')).toHaveValue(2);
    fireEvent.change(selects[0], { target: { value: '10' } });
    const stored = JSON.parse(window.localStorage.getItem(SLIDESHOW_STORAGE_KEY) ?? '{}') as SlideshowSaved;
    expect(stored.config.readSeconds).toBe(10);
    first.unmount();
    renderSlideshow('/slideshow');
    fireEvent.click(screen.getByRole('button', { name: '設定' }));
    expect(screen.getAllByRole('combobox')[0]).toHaveValue('10');
  });

  it('言語を切り替えても表示が壊れない', () => {
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'once', readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getAllByText('Find two numbers that add up to the target in one pass').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: '日本語に切り替える' }));
    expect(screen.getByText('概要')).toBeInTheDocument();
  });

  it('図解の速度を変えるとステップが速く進む', () => {
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'once', readSeconds: 5, codeSpeed: 1 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    for (let i = 0; i < 20 && !screen.queryByText(/STEP 01 \/ \d+/); i += 1) advance(5000);
    expect(screen.getByText(/STEP 01 \/ \d+/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '設定' }));
    const speedSelect = screen.getAllByRole('combobox')[1];
    fireEvent.change(speedSelect, { target: { value: '3' } });
    advance(1100);
    expect(screen.queryByText(/STEP 01 \/ \d+/)).not.toBeInTheDocument();
  });

  it('シャッフルボタンで先頭から再生し直す', () => {
    saveConfig({
      source: 'custom',
      ids: ['two-sum', 'valid-anagram', 'binary-search-answer'],
      loop: 'infinite',
      readSeconds: 5,
    });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum,valid-anagram,binary-search-answer');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(position()).toContain('2 / 3');
    fireEvent.click(screen.getByRole('button', { name: 'シャッフル' }));
    expect(position()).toContain('1 / 3');
  });

  it('現在の教材をリピートできる', () => {
    saveConfig({ source: 'custom', ids: ['two-sum', 'valid-anagram'], loop: 'infinite', readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum,valid-anagram');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(position()).toContain('2 / 2');
    fireEvent.click(screen.getByRole('button', { name: 'この教材をリピート' }));
    expect(position()).toContain('2 / 2');
    expect(position()).toContain('スライド 1 /');
  });

  it('入力例を変えて繰り返す設定を保存する', () => {
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'once', readSeconds: 5 });
    renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    fireEvent.click(screen.getByRole('button', { name: '設定' }));
    fireEvent.click(screen.getByRole('checkbox', { name: '入力例を変えて繰り返す' }));
    const stored = JSON.parse(window.localStorage.getItem(SLIDESHOW_STORAGE_KEY) ?? '{}') as SlideshowSaved;
    expect(stored.config.variants).toBe(true);
  });

  it('離脱時に Wake Lock を解放する', async () => {
    const release = vi.fn().mockResolvedValue(undefined);
    const request = vi.fn().mockResolvedValue({ release, addEventListener: vi.fn() });
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'once', readSeconds: 5, wakeLock: true });
    const view = renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    await act(async () => {
      await Promise.resolve();
    });
    expect(request).toHaveBeenCalledWith('screen');
    view.unmount();
    await act(async () => {
      await Promise.resolve();
    });
    expect(release).toHaveBeenCalled();
    Reflect.deleteProperty(navigator, 'wakeLock');
  });

  it('全画面の状態を離脱時に解除する', () => {
    const exitFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exitFullscreen });
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.body });
    saveConfig({ source: 'custom', ids: ['two-sum'], loop: 'once', readSeconds: 5 });
    const view = renderSlideshow('/slideshow?scope=custom&ids=two-sum');
    act(() => {
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    expect(document.documentElement.dataset.slideshow).toBe('fullscreen');
    view.unmount();
    expect(document.documentElement.dataset.slideshow).toBeUndefined();
    expect(exitFullscreen).toHaveBeenCalled();
    Reflect.deleteProperty(document, 'fullscreenElement');
    Reflect.deleteProperty(document, 'exitFullscreen');
  });
});
