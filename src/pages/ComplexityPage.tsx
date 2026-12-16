import { useMemo, useState } from 'react';
import { NewTabLink } from '../components/NewTabLink'
import { Link } from 'react-router-dom';
import { ArrowRight } from '../components/icons';
import { LESSON_BY_ID } from '../lessons';
import {
  CHART_HEIGHT,
  CHART_WIDTH,
  CURVES,
  EXPONENTIAL_LIMIT,
  MAX_N,
  MEASURED,
  MIN_N,
  displayOps,
  formatOps,
  type ComplexityCurve,
} from '../data/complexity';

const PAD = { left: 58, right: 18, top: 18, bottom: 38 };
const INNER_W = CHART_WIDTH - PAD.left - PAD.right;
const INNER_H = CHART_HEIGHT - PAD.top - PAD.bottom;

const TONE_COLOR: Record<ComplexityCurve['tone'], string> = {
  muted: 'var(--tone-muted)',
  active: 'var(--tone-active)',
  compare: 'var(--tone-compare)',
  done: 'var(--tone-done)',
  warn: 'var(--tone-warn)',
};

function xOf(n: number): number {
  return PAD.left + ((n - MIN_N) / (MAX_N - MIN_N)) * INNER_W;
}

function niceLogTicks(max: number): number[] {
  const ticks: number[] = [];
  let value = 1;
  while (value <= max) {
    ticks.push(value);
    value *= 10;
  }
  return ticks;
}

export function ComplexityPage() {
  const [size, setSize] = useState(16);
  const [axis, setAxis] = useState<'linear' | 'log'>('linear');
  const [enabled, setEnabled] = useState<string[]>(['log', 'linear', 'n-log-n', 'quadratic']);

  const curves = CURVES.filter((curve) => enabled.includes(curve.id));

  const { yMax, ticks } = useMemo(() => {
    const values: number[] = [];
    for (const curve of curves) {
      for (let n = MIN_N; n <= MAX_N; n += 1) {
        const value = displayOps(curve, n);
        if (value !== null) values.push(value);
      }
    }
    const peak = Math.max(1, ...values);
    if (axis === 'log') {
      const logPeak = Math.log10(1 + peak);
      return { yMax: logPeak, ticks: niceLogTicks(peak) };
    }
    return { yMax: peak, ticks: [0, peak / 4, peak / 2, (peak * 3) / 4, peak] };
  }, [curves, axis]);

  const yOf = (value: number): number => {
    const scaled = axis === 'log' ? Math.log10(1 + Math.min(value, 1e15)) : value;
    return PAD.top + INNER_H - (scaled / Math.max(yMax, 1e-9)) * INNER_H;
  };

  const pointsOf = (curve: ComplexityCurve): string => {
    const points: string[] = [];
    for (let n = MIN_N; n <= MAX_N; n += 1) {
      const value = displayOps(curve, n);
      if (value === null) break;
      points.push(`${xOf(n).toFixed(1)},${yOf(value).toFixed(1)}`);
    }
    return points.join(' ');
  };

  const toggle = (id: string) => {
    setEnabled((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const sizeLabel = formatOps(size);

  return (
    <div className="shell">
      <header className="page-head">
        <h1>計算量を見比べる</h1>
        <p className="page-head__lead">
          同じ「入力サイズ n」に対して、操作回数がどう増えるかを並べて見る。曲線の形が、
          そのまま「n が 2 倍になったとき何が起きるか」を表す。O(1) は水平、O(log n) はほぼ水平、
          O(n) は直線、O(n²) は放物線、O(2ⁿ) は壁になる。
        </p>
        <p className="page-head__meta">
          操作回数で比較（実行時間ではない） · 入力サイズは最大 {MAX_N}
        </p>
        <p className="page-head__meta">
          <Link className="btn btn--ghost btn--sm" to="/quiz/complexity">
            コードから計算量を読むクイズへ <ArrowRight size={13} />
          </Link>
        </p>
      </header>

      <section className="section" aria-labelledby="complexity-chart-heading">
        <div className="section__head">
          <h2 className="section__title" id="complexity-chart-heading">増え方の比較</h2>
          <div className="segmented" role="group" aria-label="縦軸の目盛り">
            <button
              type="button"
              className="segmented__btn"
              aria-pressed={axis === 'linear'}
              onClick={() => setAxis('linear')}
            >
              線形軸
            </button>
            <button
              type="button"
              className="segmented__btn"
              aria-pressed={axis === 'log'}
              onClick={() => setAxis('log')}
            >
              対数軸
            </button>
          </div>
        </div>

        <div className="chart-wrap">
          <svg
            className="chart"
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            role="img"
            aria-label={`計算量の比較グラフ。入力サイズ ${size} のときの値は下の表にあります。`}
          >
            <line
              x1={PAD.left}
              y1={PAD.top + INNER_H}
              x2={PAD.left + INNER_W}
              y2={PAD.top + INNER_H}
              className="chart__axis"
            />
            <line
              x1={PAD.left}
              y1={PAD.top}
              x2={PAD.left}
              y2={PAD.top + INNER_H}
              className="chart__axis"
            />

            {ticks.map((tick) => {
              const y = yOf(tick);
              return (
                <g key={tick}>
                  <line
                    x1={PAD.left}
                    y1={y}
                    x2={PAD.left + INNER_W}
                    y2={y}
                    className="chart__grid"
                  />
                  <text x={PAD.left - 8} y={y + 4} textAnchor="end" className="chart__tick">
                    {axis === 'log' ? formatOps(tick) : formatOps(tick)}
                  </text>
                </g>
              );
            })}

            {[1, 8, 16, 32, 48, 64].map((n) => (
              <text
                key={n}
                x={xOf(n)}
                y={PAD.top + INNER_H + 20}
                textAnchor="middle"
                className="chart__tick"
              >
                {n}
              </text>
            ))}

            <line
              x1={xOf(size)}
              y1={PAD.top}
              x2={xOf(size)}
              y2={PAD.top + INNER_H}
              className="chart__cursor"
            />

            {curves.map((curve) => (
              <polyline
                key={curve.id}
                points={pointsOf(curve)}
                fill="none"
                stroke={TONE_COLOR[curve.tone]}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}

            {curves.map((curve) => {
              const value = displayOps(curve, size);
              if (value === null) return null;
              return (
                <circle
                  key={curve.id}
                  cx={xOf(size)}
                  cy={yOf(value)}
                  r={3.5}
                  fill={TONE_COLOR[curve.tone]}
                />
              );
            })}

            <text x={PAD.left + INNER_W} y={CHART_HEIGHT - 4} textAnchor="end" className="chart__tick">
              入力サイズ n
            </text>
          </svg>
        </div>

        <div className="chart-slider">
          <label htmlFor="complexity-size">入力サイズ n = {sizeLabel}</label>
          <input
            id="complexity-size"
            type="range"
            min={MIN_N}
            max={MAX_N}
            step={1}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            aria-valuetext={`入力サイズ ${size}`}
          />
        </div>

        <fieldset className="chart-legend">
          <legend>表示する曲線</legend>
          {CURVES.map((curve) => (
            <label key={curve.id} className="chart-legend__item">
              <input
                type="checkbox"
                checked={enabled.includes(curve.id)}
                onChange={() => toggle(curve.id)}
              />
              <span className="chart-legend__swatch" style={{ background: TONE_COLOR[curve.tone] }} />
              <span className="chart-legend__formula">{curve.formula}</span>
              <span className="chart-legend__label">{curve.label}</span>
            </label>
          ))}
        </fieldset>

        <div className="verify-table"><table>
          <caption>n = {size} のときの値</caption>
          <thead>
            <tr>
              <th scope="col">曲線</th>
              <th scope="col">操作回数</th>
              <th scope="col">n に対する倍率</th>
            </tr>
          </thead>
          <tbody>
            {CURVES.map((curve) => {
              const value = displayOps(curve, size);
              return (
                <tr key={curve.id}>
                  <th scope="row">
                    {curve.formula}（{curve.label}）
                  </th>
                  <td>{value === null ? '—（指数的に増えるため非表示）' : formatOps(value)}</td>
                  <td>{value === null ? '—' : `${(value / Math.max(size, 1)).toFixed(1)} 倍`}</td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <p className="chart-note">
          指数の曲線は n が大きくなると桁が跳ね上がるため、n &gt; {EXPONENTIAL_LIMIT} では描画を打ち切っています。
          「値を計算しない」ことで、ブラウザが固まるのを防いでいます。
        </p>
      </section>

      <section className="section" aria-labelledby="measured-heading">
        <div className="section__head">
          <h2 className="section__title" id="measured-heading">教材のコードで数えた操作回数</h2>
        </div>
        <p>
          理論曲線は「増え方の形」しか語らない。実際に教材のコードを決定的な入力で動かし、
          比較・参照の回数を数えると、定数項や最悪ケースの違いが見える。
        </p>
        <div className="verify-table"><table>
          <thead>
            <tr>
              <th scope="col">教材・数えている操作</th>
              <th scope="col">n = {size} の操作回数</th>
              <th scope="col">入力</th>
            </tr>
          </thead>
          <tbody>
            {MEASURED.map((algorithm) => {
              const value = size <= algorithm.limit ? algorithm.ops(size) : null;
              const lesson = algorithm.lessonId ? LESSON_BY_ID[algorithm.lessonId] : undefined;
              return (
                <tr key={algorithm.id}>
                  <th scope="row">
                    {lesson ? <NewTabLink to={`/lessons/${lesson.id}`}>{lesson.title}</NewTabLink> : algorithm.label}
                    <span className="cell-note">
                      {algorithm.label}（{algorithm.counts}回数）
                    </span>
                  </th>
                  <td>{value === null ? '上限超えのため非表示' : formatOps(value)}</td>
                  <td className="cell-note">{algorithm.inputNote}</td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <p className="chart-note">
          入力が決まっているので、同じ n なら毎回同じ値になる。実行時間と違ってマシンの速さに左右されず、
          アルゴリズムの違いだけを見比べられる。ただし「最悪ケースを数えている」ことは忘れない。
        </p>
      </section>

      <section className="section" aria-labelledby="reading-heading">
        <h2 className="section__title" id="reading-heading">曲線の読み方</h2>
        <ul className="prose-list">
          <li>
            <b>最良・平均・最悪を分ける。</b>{' '}
            同じ教材でも入力によって操作回数は変わる。ここで数えているのは、二分探索なら「見つからない値」、
            マージなら「互いに交互に並ぶ」入力で、いずれも比較が最も多くなる最悪ケース。
          </li>
          <li>
            <b>定数項は形を変えない。</b>{' '}
            2n と 100n はどちらも O(n)。曲線の傾きが同じで、縦にずれるだけ。n が十分大きくなれば、
            定数項の差より増え方の差が効いてくる。
          </li>
          <li>
            <b>対数軸は「桁」を見るため。</b>{' '}
            線形軸では 2ⁿ がすぐ画面外に出てしまう。対数軸にすると、O(1) から O(2ⁿ) までを 1 枚で比べられる。
            ただし「曲線の傾き」は対数軸では変わって見えるので、形の比較は線形軸で行う。
          </li>
          <li>
            <b>実測は時間ではない。</b>{' '}
            操作回数はアルゴリズムの性質を表すが、実際の速さはキャッシュ・分岐予測・言語処理系にも左右される。
            「操作回数が少ない = 必ず速い」ではない。
          </li>
        </ul>
      </section>
    </div>
  );
}


