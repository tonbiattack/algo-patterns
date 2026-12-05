import type { IntervalLayer } from '../../engine/types';

/** 区間スケジュール。時間軸の上に区間を並べ、カーソルを縦線で示す。 */
export function IntervalsView({ layer }: { layer: IntervalLayer }) {
  const max = Math.max(1, layer.max);
  const step = Math.max(1, Math.ceil(max / 6));
  const ticks: number[] = [];
  for (let value = 0; value <= max; value += step) ticks.push(value);
  if (ticks[ticks.length - 1] !== max) ticks.push(max);

  const description = layer.intervals
    .map((interval) => `${interval.label ?? ''} ${interval.start}–${interval.end}`.trim())
    .join('、');

  return (
    <div
      className="intervals"
      role="img"
      aria-label={description ? `時間軸上の区間: ${description}` : '時間軸上の区間'}
    >
      <div className="intervals__plot">
        <div className="intervals__axis" aria-hidden="true">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="intervals__tick"
              style={{ left: `${(tick / max) * 100}%` }}
            >
              {tick}
            </span>
          ))}
        </div>

        <div className="intervals__rows">
          {layer.intervals.map((interval, index) => {
            const width = Math.max(0, ((interval.end - interval.start) / max) * 100);
            return (
              <div className="interval" key={index}>
                <span className="interval__label">
                  {interval.label ?? `${interval.start}–${interval.end}`}
                </span>
                <div
                  className="interval__bar"
                  data-tone={interval.tone}
                  style={{
                    left: `${(interval.start / max) * 100}%`,
                    width: `${width}%`,
                  }}
                >
                  {width > 14 ? `${interval.start}–${interval.end}` : ''}
                </div>
              </div>
            );
          })}
        </div>

        {layer.cursor !== undefined ? (
          <div
            className="intervals__cursor"
            style={{ left: `${(Math.min(Math.max(layer.cursor, 0), max) / max) * 100}%` }}
            aria-hidden="true"
          />
        ) : null}
      </div>
    </div>
  );
}
