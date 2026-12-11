import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../i18n/useLocale';
import { CATEGORY_MAP } from '../engine/lesson';
import { getLesson } from '../lessons';
import {
  applyHistory,
  collectHistory,
  historyFileName,
  parseHistory,
  toCsv,
  toJson,
  toMarkdown,
  type ImportPreview,
  type LessonTitleLookup,
} from '../lib/history';
import '../styles/tools.css';

const lookup: LessonTitleLookup = (lessonId) => {
  const lesson = getLesson(lessonId);
  if (!lesson) return undefined;
  return { title: lesson.title, category: CATEGORY_MAP.get(lesson.category)?.label ?? lesson.category };
};

type ExportKind = 'json' | 'csv' | 'markdown';

function download(name: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function HistoryPage() {
  const { locale } = useLocale();
  const en = locale === 'en';
  const [summary, setSummary] = useState(() => collectHistory(window.localStorage));
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const cards = Object.values(summary.review.cards);
  const reviewed = cards.length;
  const quizzes = Object.keys(summary.progress.quizzes).length;

  const exportAs = (kind: ExportKind) => {
    const bundle = collectHistory(window.localStorage);
    if (kind === 'json') download(historyFileName('json'), toJson(bundle), 'application/json');
    else if (kind === 'csv') download(historyFileName('csv'), toCsv(bundle, lookup), 'text/csv');
    else download(historyFileName('md'), toMarkdown(bundle, lookup), 'text/markdown');
    setStatus(
      en
        ? kind === 'json' ? 'Exported JSON.' : kind === 'csv' ? 'Exported CSV.' : 'Exported Markdown.'
        : kind === 'json' ? 'JSON を書き出しました。' : kind === 'csv' ? 'CSV を書き出しました。' : 'Markdown を書き出しました。',
    );
  };

  const onFile = async (file: File | undefined) => {
    setPreview(null);
    setConfirmed(false);
    setStatus('');
    if (!file) return;
    const text = await file.text();
    setPreview(parseHistory(text));
  };

  const apply = () => {
    if (!preview?.bundle || preview.errors.length > 0) return;
    if (mode === 'replace' && !confirmed) return;
    const next = applyHistory(window.localStorage, preview.bundle, mode);
    setSummary(next);
    setStatus(
      en
        ? (mode === 'merge' ? 'Merged' : 'Replaced') + ' your history (seen ' + next.progress.seen.length + ', reviews ' + Object.keys(next.review.cards).length + ').'
        : `学習履歴を${mode === 'merge' ? '統合' : '置き換え'}しました（学習済み ${next.progress.seen.length}・復習 ${Object.keys(next.review.cards).length}）。`,
    );
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="shell history">
      <header className="page-head">
        <p className="page-head__eyebrow">HISTORY</p>
        <h1>{en ? "History backup" : "学習履歴のバックアップ"}</h1>
        <p className="page-head__lead">
          {en ? "Save what you have read, your quiz record and your review schedule as JSON and move it to another device. CSV is for spreadsheets, Markdown for sharing with an AI. Files are processed in the browser and never uploaded." : "学習済みの図版・クイズの記録・復習の予定を、JSON で保存して別の端末へ移せます。CSV は表計算での分析、Markdown は AI への共有向けです。ファイルはブラウザの中だけで処理し、どこにも送りません。"}
        </p>
        <p className="page-head__meta">
          {en ? "Seen " + summary.progress.seen.length + " · reviews " + reviewed + " · quizzes " + quizzes : "学習済み " + summary.progress.seen.length + " 図版 ・ 復習 " + reviewed + " 件 ・ クイズ " + quizzes + " 件"}
        </p>
      </header>

      <section className="history__block" aria-labelledby="history-export-heading">
        <h2 id="history-export-heading">{en ? "Export" : "書き出す"}</h2>
        <p className="history__lead">{en ? "This is the history stored in this browser. It contains no personal data." : "現在のブラウザに保存されている学習履歴です。個人情報は含まれません。"}</p>
        <div className="history__actions">
          <button type="button" className="btn" onClick={() => exportAs('json')}>
            {en ? "JSON (backup)" : "JSON（バックアップ）"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => exportAs('csv')}>
            {en ? "CSV (analysis)" : "CSV（分析）"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => exportAs('markdown')}>
            {en ? "Markdown (AI sharing)" : "Markdown（AI 共有）"}
          </button>
        </div>
        <p className="history__status" role="status">
          {status}
        </p>
      </section>

      <section className="history__block" aria-labelledby="history-import-heading">
        <h2 id="history-import-heading">{en ? "Import" : "読み込む"}</h2>
        <p className="history__lead">
          {en ? "Pick a JSON file to preview the counts and duplicates before applying it. Up to 2 MB." : "JSON を選ぶと、適用する前に件数と重複を表示します。上限は 2MB です。"}
        </p>
        <label className="history__file">
          <span>{en ? "JSON file" : "JSON ファイル"}</span>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(event) => void onFile(event.target.files?.[0])}
          />
        </label>

        {preview ? (
          <div className="history__preview" role="group" aria-label={en ? "Import preview" : "読み込む内容"}>
            {preview.errors.length > 0 ? (
              <ul className="history__errors">
                {preview.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            ) : (
              <>
                <p>
                  {en ? "Seen " + preview.counts.seen + " · reviews " + preview.counts.cards + " · quizzes" : "学習済み " + preview.counts.seen + " 図版 ・ 復習 " + preview.counts.cards + " 件 ・ クイズ"}{" "}
                  {preview.counts.quizzes} 件
                  {preview.duplicates > 0 ? ` ・ 重複 ${preview.duplicates} 件を統合` : ''}
                </p>
                {preview.warnings.length > 0 ? (
                  <ul className="history__warnings">
                    {preview.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                ) : null}
                <fieldset className="history__mode">
                  <legend>{en ? "How to apply" : "適用のしかた"}</legend>
                  <label>
                    <input
                      type="radio"
                      name="history-mode"
                      checked={mode === 'merge'}
                      onChange={() => setMode('merge')}
                    />{' '}
                    {en ? "Merge (keep existing records)" : "統合する（既存の記録を残す）"}
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="history-mode"
                      checked={mode === 'replace'}
                      onChange={() => setMode('replace')}
                    />{' '}
                    {en ? "Replace (erase current records)" : "置き換える（今の記録を消す）"}
                  </label>
                </fieldset>
                {mode === 'replace' ? (
                  <label className="history__confirm">
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={(event) => setConfirmed(event.target.checked)}
                    />{' '}
                    {en ? "I agree to replace the current history" : "今の学習履歴を置き換えることに同意します"}
                  </label>
                ) : null}
                <div className="history__actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={apply}
                    disabled={mode === 'replace' && !confirmed}
                  >
                    {en ? "Apply" : "この内容を適用"}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => {
                      setPreview(null);
                      if (fileRef.current) fileRef.current.value = '';
                    }}
                  >
                    {en ? "Cancel" : "取り消す"}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}
      </section>

      <p className="history__back">
        <Link to="/review">{en ? "Review dashboard" : "復習ダッシュボードへ"}</Link> ・ <Link to="/lessons">{en ? "Lessons" : "図鑑へ"}</Link>
      </p>
    </div>
  );
}

