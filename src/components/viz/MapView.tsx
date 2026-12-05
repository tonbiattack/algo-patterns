import type { MapLayer } from '../../engine/types';

/** ハッシュマップ／集合のエントリ一覧。 */
export function MapView({ layer }: { layer: MapLayer }) {
  if (layer.entries.length === 0) {
    return (
      <div className="map">
        <span className="map__entry map__entry--empty">
          <span className="map__key">空</span>
        </span>
      </div>
    );
  }

  return (
    <div className="map">
      {layer.entries.map((entry, index) => (
        <span key={index} className="map__entry" data-tone={entry.tone}>
          <span className="map__key">{entry.key}</span>
          <span>{entry.value}</span>
        </span>
      ))}
    </div>
  );
}
