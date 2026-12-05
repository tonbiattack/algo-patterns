import type { ListLayer } from '../../engine/types';

/** スタック（末尾が頂上）とキュー（先頭が取り出し口）のリスト。 */
export function ListView({ layer }: { layer: ListLayer }) {
  const marks = layer.marks ?? [];
  const toneOf = (index: number) => marks.find((mark) => mark.index === index)?.tone;

  return (
    <div className={`listbox listbox--${layer.style}`}>
      <span className="listbox__label">
        {layer.headLabel ?? (layer.style === 'stack' ? 'stack' : 'queue')}
      </span>
      <div className="listbox__items">
        {layer.items.map((item, index) => (
          <span key={index} className="listbox__item" data-tone={toneOf(index)}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
