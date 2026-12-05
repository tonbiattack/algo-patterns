import type { BitLayer } from '../../engine/types';

/** ビット列。左が上位ビットで、各ビットの重みを添える。 */
export function BitsView({ layer }: { layer: BitLayer }) {
  const length = layer.bits.length;
  const marks = layer.marks ?? [];

  return (
    <div>
      <div className="bits">
        {layer.bits.map((bit, index) => {
          const mark = marks.find((item) => item.index === index);
          const weight = 2 ** (length - 1 - index);
          return (
            <div key={index} className="bit" data-tone={mark?.tone}>
              <span className="bit__box">{bit}</span>
              <span className="bit__weight">{weight}</span>
            </div>
          );
        })}
      </div>
      {layer.valueLabel ? <div className="bits__value">{layer.valueLabel}</div> : null}
    </div>
  );
}
