import type { Frame, Tone } from '../../engine/types';
import { FrameView } from './FrameView';

const TONE_LABEL: Record<Tone, string> = {
  active: '現在の操作',
  compare: '比較・参照',
  done: '確定・結果',
  warn: '注意・違反',
  muted: '範囲外',
};

const TONE_ORDER: Tone[] = ['active', 'compare', 'done', 'warn', 'muted'];

function tonesInFrame(frame: Frame): Tone[] {
  const found = new Set<Tone>();

  const add = (tone?: Tone) => {
    if (tone) found.add(tone);
  };

  frame.arrays?.forEach((layer) => {
    layer.pointers?.forEach((pointer) => add(pointer.tone));
    layer.ranges?.forEach((range) => add(range.tone));
    layer.marks?.forEach((mark) => add(mark.tone));
  });
  frame.table?.marks?.forEach((mark) => add(mark.tone));
  frame.table?.links?.forEach((link) => add(link.tone));
  frame.lists?.forEach((layer) => layer.marks?.forEach((mark) => add(mark.tone)));
  frame.maps?.forEach((layer) => layer.entries.forEach((entry) => add(entry.tone)));
  frame.graph?.nodes.forEach((node) => add(node.tone));
  frame.graph?.edges.forEach((edge) => add(edge.tone));
  frame.tree?.nodes.forEach((node) => add(node.tone));
  frame.tree?.edges.forEach((edge) => add(edge.tone));
  frame.intervals?.intervals.forEach((interval) => add(interval.tone));
  frame.bits?.marks?.forEach((mark) => add(mark.tone));

  return TONE_ORDER.filter((tone) => found.has(tone));
}

/** 可視化ステージ。見出し・本文・凡例をまとめる。 */
export function Stage({
  frame,
  title = '可視化',
  meta,
}: {
  frame: Frame;
  title?: string;
  meta?: string;
}) {
  const tones = tonesInFrame(frame);

  return (
    <section className="stage" aria-label={title}>
      <div className="stage__head">
        <span>
          <b>{title}</b>
        </span>
        {meta ? <span>{meta}</span> : null}
      </div>
      <div className="stage__body">
        <FrameView frame={frame} />
      </div>
      {tones.length > 0 ? (
        <div className="stage__legend" aria-hidden="true">
          {tones.map((tone) => (
            <span key={tone} className="legend__item">
              <span className="legend__swatch" data-tone={tone} />
              {TONE_LABEL[tone]}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}
