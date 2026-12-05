import type { Frame } from '../../engine/types';
import { ArrayView } from './ArrayView';
import { BitsView } from './BitsView';
import { IntervalsView } from './IntervalsView';
import { ListView } from './ListView';
import { MapView } from './MapView';
import { NodeLinkView } from './NodeLinkView';
import { TableView } from './TableView';

/** 1 ステップ分のフレームを、含まれるレイヤーだけ描く。 */
export function FrameView({ frame }: { frame: Frame }) {
  return (
    <div className="viz">
      {frame.graph ? (
        <NodeLinkView
          nodes={frame.graph.nodes}
          edges={frame.graph.edges}
          width={frame.graph.width}
          height={frame.graph.height}
          directed={frame.graph.edges.some((edge) => edge.directed)}
          label={frame.graph.label}
        />
      ) : null}

      {frame.tree ? (
        <NodeLinkView
          nodes={frame.tree.nodes}
          edges={frame.tree.edges}
          width={frame.tree.width}
          height={frame.tree.height}
          label={frame.tree.label}
        />
      ) : null}

      {frame.arrays?.map((layer, index) => (
        <div key={`array-${index}`} className="viz__block">
          {layer.label ? <span className="viz__label">{layer.label}</span> : null}
          <ArrayView layer={layer} />
        </div>
      ))}

      {frame.table ? (
        <div className="viz__block">
          {frame.table.label ? <span className="viz__label">{frame.table.label}</span> : null}
          <TableView layer={frame.table} />
        </div>
      ) : null}

      {frame.lists?.map((layer, index) => (
        <div key={`list-${index}`} className="viz__block">
          {layer.label ? <span className="viz__label">{layer.label}</span> : null}
          <ListView layer={layer} />
        </div>
      ))}

      {frame.maps?.map((layer, index) => (
        <div key={`map-${index}`} className="viz__block">
          {layer.label ? <span className="viz__label">{layer.label}</span> : null}
          <MapView layer={layer} />
        </div>
      ))}

      {frame.intervals ? (
        <div className="viz__block">
          {frame.intervals.label ? (
            <span className="viz__label">{frame.intervals.label}</span>
          ) : null}
          <IntervalsView layer={frame.intervals} />
        </div>
      ) : null}

      {frame.bits ? (
        <div className="viz__block">
          {frame.bits.label ? <span className="viz__label">{frame.bits.label}</span> : null}
          <BitsView layer={frame.bits} />
        </div>
      ) : null}

      {frame.caption ? <p className="stage__caption">{frame.caption}</p> : null}
    </div>
  );
}
