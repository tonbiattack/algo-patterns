import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LANG_LABEL, type Lang } from '../engine/lesson';
import { Check, Copy } from './icons';

const LANGS: Lang[] = ['ts', 'python', 'go'];

/** 行末コメントを、文字列リテラルの中の記号と取り違えないように分割する。 */
function splitComment(line: string, lang: Lang): [string, string] {
  const marker = lang === 'python' ? '#' : '//';
  let quote: string | null = null;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quote) {
      if (char === '\\') {
        i += 1;
        continue;
      }
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      continue;
    }
    if (line.startsWith(marker, i)) {
      return [line.slice(0, i), line.slice(i)];
    }
  }
  return [line, ''];
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 権限がない場合は下のフォールバックへ */
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/** 言語切り替え・コピー付きのコード表示。実行中は該当行を強調する。 */
export function CodePane({
  code,
  activeLine,
  defaultLang = 'ts',
}: {
  code: Record<Lang, string>;
  activeLine?: number;
  defaultLang?: Lang;
}) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const [copied, setCopied] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const lines = useMemo(() => code[lang].replace(/\n$/, '').split('\n'), [code, lang]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // 実行中の行が画面外なら、コード欄の中だけをスクロールする。
  useEffect(() => {
    if (lang !== 'ts' || activeLine === undefined) return;
    const body = bodyRef.current;
    if (!body) return;
    const element = body.querySelector<HTMLElement>(`[data-line="${activeLine}"]`);
    if (!element) return;
    const top = element.offsetTop;
    const bottom = top + element.offsetHeight;
    if (top < body.scrollTop || bottom > body.scrollTop + body.clientHeight) {
      body.scrollTop = Math.max(0, top - body.clientHeight / 2);
    }
  }, [activeLine, lang]);

  return (
    <div className="code">
      <div className="code__tabs">
        <div className="code__tablist" role="tablist" aria-label="コードの言語">
        {LANGS.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            id={`${uid}-tab-${value}`}
            aria-selected={lang === value}
            aria-controls={`${uid}-panel`}
            className="code__tab"
            onClick={() => setLang(value)}
          >
            {LANG_LABEL[value]}
          </button>
          ))}
        </div>
        <button
          type="button"
          className="code__copy"
          onClick={async () => {
            const ok = await copyText(code[lang]);
            if (ok) setCopied(true);
          }}
          aria-label={`${LANG_LABEL[lang]} のコードをコピー`}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'コピーしました' : 'コピー'}
        </button>
      </div>

      <div
        className="code__body"
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${lang}`}
        ref={bodyRef}
        tabIndex={0}
      >
        {lines.map((line, index) => {
          const lineNo = index + 1;
          const [text, comment] = splitComment(line, lang);
          const active = lang === 'ts' && activeLine === lineNo;
          return (
            <div
              key={lineNo}
              className="code-line"
              data-line={lineNo}
              data-active={active}
              aria-current={active ? 'step' : undefined}
            >
              <span className="code-line__no" aria-hidden="true">
                {lineNo}
              </span>
              <code className="code-line__text">
                {text}
                {comment ? <span className="code-comment">{comment}</span> : null}
              </code>
            </div>
          );
        })}
      </div>

      {lang !== 'ts' ? (
        <p className="code__note">
          行のハイライトは TypeScript 版に対応しています。他言語は処理の順序を読み取るための参考です。
        </p>
      ) : null}
    </div>
  );
}
