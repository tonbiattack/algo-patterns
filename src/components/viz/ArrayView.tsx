import type { ArrayLayer } from '../../engine/types';

/**
 * 配列レイヤー。値のセル、添字、ポインタ、範囲、マークを重ねて描く。
 * ポインタは同じ添字に複数置ける（lo と hi など）。
 */
export function ArrayView({ layer }: { layer: ArrayLayer }) {
  const count = Math.max(1, layer.values.length);
  const base = layer.indexBase ?? 0;
  const pointers = layer.pointers ?? [];
  const ranges = layer.ranges ?? [];
  const marks = layer.marks ?? [];

  return (
    <div className="arr">
      <div className="arr__row">
        {ranges.map((range, index) => (
          <div
            key={`range-${index}`}
            className="arr__range"
            data-tone={range.tone ?? 'compare'}
            style={{
              left: `${(range.from / count) * 100}%`,
              width: `${((range.to - range.from + 1) / count) * 100}%`,
            }}
          >
            <label>{range.label}</label>
          </div>
        ))}

        <div className="arr__cells">
          {layer.values.map((value, index) => {
            const mark = marks.find((item) => item.index === index);
            const here = pointers.filter((pointer) => pointer.index === index);
            const hidden = layer.hideValues === true && !mark && here.length === 0;
            const sub = layer.subLabels?.[index];

            return (
              <div
                key={index}
                className={`cell${hidden ? ' cell--hidden' : ''}`}
                data-tone={mark?.tone}
              >
                {here.length > 0 ? (
                  <span
                    className="cell__ptr"
                    data-tone={here[0].tone ?? 'active'}
                    aria-hidden="true"
                  >
                    {here.map((pointer) => pointer.label).join(' ')}
                  </span>
                ) : null}
                <div className="cell__box">
                  <span className="visually-hidden">添字 {index + base}、値 </span>
                  {value}
                </div>
                <span className="cell__index" aria-hidden="true">
                  {index + base}
                </span>
                {sub ? (
                  <span className="cell__sub" title={sub}>
                    {sub}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
