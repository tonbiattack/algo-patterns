import { Fragment, type ReactNode } from 'react';

/**
 * 教材の文章に埋め込まれた `コード` を <code> として描く。
 * バッククォート以外の記法は解釈しない（HTML を dangerouslySetInnerHTML しない）。
 */
export function RichText({ text }: { text: ReactNode }) {
  if (typeof text !== 'string') return <>{text}</>;
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
          return <code key={index}>{part.slice(1, -1)}</code>;
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}
