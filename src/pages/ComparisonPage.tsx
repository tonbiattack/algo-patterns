import { useEffect, useMemo, useRef, useState } from 'react';
import { NewTabLink } from '../components/NewTabLink'
import { Link, useParams } from 'react-router-dom';
import { COMPARISON_BY_ID, COMPARISONS, type Comparison } from '../data/comparisons';
import { Stage } from '../components/viz/Stage';
import { Pause, Play, Rewind, StepBack, StepForward } from '../components/icons';
import { SPEEDS, type Speed } from '../hooks/usePlayer';
import type { Trace } from '../engine/types';

function safeRun(run: (raw: string) => Trace, input: string): { trace?: Trace; error?: string } {
  try {
    return { trace: run(input) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : '入力の解析に失敗しました。' };
  }
}

function SideView({
  trace,
  index,
  last,
  onPrev,
  onNext,
  label,
  technique,
  complexity,
  metric,
}: {
  trace: Trace;
  index: number;
  last: number;
  onPrev: () => void;
  onNext: () => void;
  label: string;
  technique: string;
  complexity: string;
  metric: string;
}) {
  const step = trace.steps[Math.min(index, last)];
  return (
    <section className="compare-side" aria-label={`${label}のトレース`}>
      <header className="compare-side__head">
        <div>
          <h3>{label}</h3>
          <p className="cell-note">{technique}</p>
        </div>
        <p className="compare-side__meta">
          {complexity}
          <br />
          指標: {metric}
        </p>
      </header>

      <div className="compare-side__player">
        <button
          type="button"
          className="ctrl"
          onClick={onPrev}
          disabled={index === 0}
          aria-label={`${label}の 1 つ前のステップ`}
        >
          <StepBack size={14} />
        </button>
        <span className="player__stepno" aria-live="polite">
          ステップ <b>{Math.min(index, last) + 1}</b> / {last + 1}
        </span>
        <button
          type="button"
          className="ctrl"
          onClick={onNext}
          disabled={index >= last}
          aria-label={`${label}の 1 つ次のステップ`}
        >
          <StepForward size={14} />
        </button>
      </div>

      <Stage frame={step.frame} title="状態" meta={step.note} />

      <p className="compare-side__note">{step.note}</p>
      {step.vars && step.vars.length > 0 && (
        <dl className="compare-vars">
          {step.vars.map((variable) => (
            <div key={variable.name}>
              <dt>{variable.name}</dt>
              <dd data-tone={variable.tone}>{String(variable.value)}</dd>
            </div>
          ))}
        </dl>
      )}
      {index >= last && (
        <p className="compare-side__output">
          結果: <b>{trace.output}</b>
        </p>
      )}
    </section>
  );
}

export function ComparisonPage() {
  const { id } = useParams();
  const comparison: Comparison | undefined = id ? COMPARISON_BY_ID.get(id) : undefined;

  if (!comparison) {
    return (
      <div className="shell">
        <header className="page-head">
          <h1>比較が見つかりません</h1>
          <p className="page-head__lead">
            比較の一覧から選び直してください。 <Link to="/compare">比較の一覧へ</Link>
          </p>
        </header>
      </div>
    );
  }

  return <ComparisonView comparison={comparison} />;
}

function ComparisonView({ comparison }: { comparison: Comparison }) {
  const [presetIndex, setPresetIndex] = useState(0);
  const [input, setInput] = useState(comparison.presets[0].input);
  const [draft, setDraft] = useState(comparison.presets[0].input);
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const timer = useRef<number | null>(null);

  const left = useMemo(() => safeRun(comparison.left.run, input), [comparison, input]);
  const right = useMemo(() => safeRun(comparison.right.run, input), [comparison, input]);
  const error = left.error ?? right.error;
  const leftLast = (left.trace?.steps.length ?? 1) - 1;
  const rightLast = (right.trace?.steps.length ?? 1) - 1;

  const reset = () => {
    setLeftIndex(0);
    setRightIndex(0);
    setPlaying(false);
  };

  const applyPreset = (index: number) => {
    setPresetIndex(index);
    setInput(comparison.presets[index].input);
    setDraft(comparison.presets[index].input);
    reset();
  };

  const commit = () => {
    if (draft.trim() === '') return;
    setInput(draft);
    reset();
  };

  const position = useRef({ left: 0, right: 0 });
  useEffect(() => {
    position.current = { left: leftIndex, right: rightIndex };
  }, [leftIndex, rightIndex]);

  useEffect(() => {
    if (!playing) return;
    timer.current = window.setInterval(() => {
      const nextLeft = Math.min(position.current.left + 1, leftLast);
      const nextRight = Math.min(position.current.right + 1, rightLast);
      setLeftIndex(nextLeft);
      setRightIndex(nextRight);
      if (nextLeft >= leftLast && nextRight >= rightLast) setPlaying(false);
    }, 1000 / speed);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [playing, speed, leftLast, rightLast]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;
      if (event.key === 'End') {
        event.preventDefault();
        setLeftIndex(leftLast);
        setRightIndex(rightLast);
        setPlaying(false);
      } else if (event.key === 'Home') {
        event.preventDefault();
        reset();
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        setLeftIndex((current) => Math.max(0, Math.min(leftLast, current + delta)));
        setRightIndex((current) => Math.max(0, Math.min(rightLast, current + delta)));
      } else if (event.key === ' ') {
        event.preventDefault();
        setPlaying((current) => !current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leftLast, rightLast]);

  const counterexamplePreset = comparison.presets.findIndex((preset) => preset.label.includes('反例'));
  const activePreset = comparison.presets[presetIndex];

  return (
    <div className="shell">
      <nav className="breadcrumbs" aria-label="パンくず">
        <Link to="/compare">比較</Link>
        <span aria-hidden="true">/</span>
        <span>{comparison.title}</span>
      </nav>

      <header className="page-head">
        <h1>{comparison.title}</h1>
        <p className="page-head__lead">{comparison.problem}</p>
        <p className="page-head__meta">
          関連教材:{' '}
          {Object.entries(comparison.lessonTitles).map(([lessonId, lessonTitle]) => (
            <NewTabLink key={lessonId} to={`/lessons/${lessonId}`} className="compare-lesson-link">
              {lessonTitle}
            </NewTabLink>
          ))}
        </p>
      </header>

      <section className="section" aria-labelledby="compare-controls-heading">
        <div className="section__head">
          <h2 className="section__title" id="compare-controls-heading">
            同じ入力で並べる
          </h2>
        </div>

        <div className="compare-presets" role="group" aria-label="入力例">
          {comparison.presets.map((preset, index) => (
            <button
              key={preset.label}
              type="button"
              className="btn btn--ghost btn--sm"
              aria-pressed={presetIndex === index}
              onClick={() => applyPreset(index)}
            >
              {preset.label}
            </button>
          ))}
          {counterexamplePreset >= 0 && presetIndex !== counterexamplePreset && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => applyPreset(counterexamplePreset)}
            >
              反例を試す
            </button>
          )}
        </div>

        <p className="chart-note">{activePreset.note}</p>

        <div className="compare-input">
          <label htmlFor="compare-input-field">入力</label>
          <input
            id="compare-input-field"
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commit();
            }}
          />
          <button type="button" className="btn btn--sm" onClick={commit}>
            更新
          </button>
          {error && (
            <span className="compare-input__error" role="alert">
              {error}
            </span>
          )}
        </div>

        <div className="compare-controls">
          <button
            type="button"
            className="ctrl"
            onClick={reset}
            disabled={leftIndex === 0 && rightIndex === 0}
            aria-label="両方を先頭に戻す"
          >
            <Rewind size={15} />
          </button>
          <button
            type="button"
            className="ctrl ctrl--primary"
            onClick={() => setPlaying((current) => !current)}
            aria-label={playing ? '両方の再生を止める' : '両方を再生する'}
            disabled={Boolean(error)}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <label className="speed">
            速度
            <select
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value) as Speed)}
              aria-label="比較の再生速度"
            >
              {SPEEDS.map((value) => (
                <option key={value} value={value}>
                  {value}×
                </option>
              ))}
            </select>
          </label>
          <span className="player__hint" aria-hidden="true">
            1 ステップずつは、各列のボタンで進められます
          </span>
        </div>

        {!error && left.trace && right.trace ? (
          <div className="compare-grid">
            <SideView
              trace={left.trace}
              index={leftIndex}
              last={leftLast}
              onPrev={() => setLeftIndex((current) => Math.max(0, current - 1))}
              onNext={() => setLeftIndex((current) => Math.min(leftLast, current + 1))}
              label={comparison.left.label}
              technique={comparison.left.technique}
              complexity={comparison.left.complexity}
              metric={comparison.left.metric}
            />
            <SideView
              trace={right.trace}
              index={rightIndex}
              last={rightLast}
              onPrev={() => setRightIndex((current) => Math.max(0, current - 1))}
              onNext={() => setRightIndex((current) => Math.min(rightLast, current + 1))}
              label={comparison.right.label}
              technique={comparison.right.technique}
              complexity={comparison.right.complexity}
              metric={comparison.right.metric}
            />
          </div>
        ) : null}
      </section>

      <section className="section" aria-labelledby="compare-notes-heading">
        <h2 className="section__title" id="compare-notes-heading">
          使い分けの条件
        </h2>
        <div className="compare-notes">
          <div>
            <h3>{comparison.left.label} を使うとき</h3>
            <p>{comparison.when.left}</p>
          </div>
          <div>
            <h3>{comparison.right.label} を使うとき</h3>
            <p>{comparison.when.right}</p>
          </div>
          <div>
            <h3>典型的な誤用</h3>
            <p>{comparison.misuse}</p>
          </div>
          <div>
            <h3>反例・注意</h3>
            <p>{comparison.counterexample}</p>
          </div>
        </div>
        <p className="compare-conclusion">
          <b>選び方:</b> {comparison.conclusion}
        </p>
      </section>

      <section className="section" aria-labelledby="compare-code-heading">
        <h2 className="section__title" id="compare-code-heading">
          コード（TypeScript）
        </h2>
        <div className="compare-codes">
          {[comparison.left, comparison.right].map((side) => (
            <figure key={side.label} className="compare-code">
              <figcaption>{side.label}</figcaption>
              <pre>
                <code>{side.code}</code>
              </pre>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}

export function CompareIndexPage() {
  return (
    <div className="shell">
      <header className="page-head">
        <h1>解き方を並べる</h1>
        <p className="page-head__lead">
          同じ問題を、愚直な解と最適な解の 2 通りで再生する。どこで差がつくのか、操作回数と
          フレームの進み方で確かめる。片方が先に終わっても、もう片方は最後の状態を保つ。
        </p>
        <p className="page-head__meta">{COMPARISONS.length} 組 · 指標は実時間ではなく操作回数</p>
      </header>

      <div className="compare-list">
        {COMPARISONS.map((comparison) => (
          <Link key={comparison.id} className="compare-card" to={`/compare/${comparison.id}`}>
            <h2>{comparison.title}</h2>
            <p>{comparison.problem}</p>
            <p className="compare-card__meta">
              {comparison.left.complexity} ↔ {comparison.right.complexity}
            </p>
          </Link>
        ))}
      </div>

      <Link className="compare-card compare-card--speed" to="/compare/speed">
        <h2>操作回数と実測時間</h2>
        <p>同じ入力で 2 つの解を実際に走らせ、操作回数と実測時間を分けて比べる。</p>
        <p className="compare-card__meta">6 組 · ウォームアップ + 中央値</p>
      </Link>

      <section className="section section--prose" aria-labelledby="compare-caveat">
        <h2 className="section__title" id="compare-caveat">
          操作回数の数え方
        </h2>
        <ul className="prose-list">
          <li>比較・参照・遷移など、アルゴリズムの本体で起きる操作だけを数える。出力や UI の処理は数えない。</li>
          <li>違う処理を同じ土俵に乗せない。並べ替えの「比較」と、ハッシュの「参照」は同じ 1 回でも意味が違う。</li>
          <li>実行時間は環境で変わるため、優劣の根拠にしない。ここでの指標は「入力に対して何回作業したか」。</li>
        </ul>
      </section>
    </div>
  );
}

