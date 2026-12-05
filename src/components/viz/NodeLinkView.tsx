import { useId } from 'react';
import type { Tone } from '../../engine/types';

export interface DiagramNode {
  id: string;
  label?: string;
  x: number;
  y: number;
  tone?: Tone;
  badge?: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string | number;
  tone?: Tone;
  directed?: boolean;
}

const TONE_FILL: Record<Tone, string> = {
  active: 'var(--accent)',
  compare: 'var(--indigo)',
  done: 'var(--moss)',
  warn: 'var(--amber)',
  muted: 'var(--line-strong)',
};

const RADIUS = 15;

/** グラフ・木の共通描画。ノードは円、辺は線（有向なら矢印）。 */
export function NodeLinkView({
  nodes,
  edges,
  width = 560,
  height = 300,
  directed = false,
  label,
}: {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  width?: number;
  height?: number;
  directed?: boolean;
  label?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const arrowTones = new Set<Tone>();

  const lines = edges.flatMap((edge, index) => {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) return [];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy) || 1;
    const ux = dx / distance;
    const uy = dy / distance;
    const startX = from.x + ux * RADIUS;
    const startY = from.y + uy * RADIUS;
    const endX = to.x - ux * (RADIUS + (directed ? 6 : 0));
    const endY = to.y - uy * (RADIUS + (directed ? 6 : 0));
    const showArrow = edge.directed ?? directed;
    if (showArrow) arrowTones.add(edge.tone ?? 'compare');

    return [
      <g key={`edge-${index}`}>
        <line
          className="graph__edge"
          data-tone={edge.tone}
          x1={startX}
          y1={startY}
          x2={endX}
          y2={endY}
          markerEnd={showArrow ? `url(#${uid}-arrow-${edge.tone ?? 'compare'})` : undefined}
        />
        {edge.label !== undefined && String(edge.label) !== '' ? (
          <text
            className="graph__edge-label"
            x={(startX + endX) / 2}
            y={(startY + endY) / 2 - 4}
            style={{ stroke: 'var(--paper-2)', strokeWidth: 3, paintOrder: 'stroke' }}
          >
            {edge.label}
          </text>
        ) : null}
      </g>,
    ];
  });

  return (
    <div className="graph">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label={label ?? 'グラフの状態'}
      >
        <defs>
          {[...arrowTones].map((tone) => (
            <marker
              key={tone}
              id={`${uid}-arrow-${tone}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" fill={TONE_FILL[tone]} />
            </marker>
          ))}
        </defs>

        {lines}

        {nodes.map((node) => (
          <g key={node.id}>
            <circle
              className="graph__node"
              data-tone={node.tone}
              cx={node.x}
              cy={node.y}
              r={RADIUS}
            />
            <text className="graph__label" x={node.x} y={node.y}>
              {node.label ?? ''}
            </text>
            {node.badge ? (
              <text className="graph__badge" x={node.x} y={node.y - RADIUS - 6}>
                {node.badge}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
    </div>
  );
}
