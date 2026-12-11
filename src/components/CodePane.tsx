import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LANG_LABEL, type Lang } from '../engine/lesson';
import { syncedLine } from '../data/line-map';
import { highlightLine } from './highlight';
import { Check, Copy } from './icons';
import { useLocale } from '../i18n/useLocale';

const LANGS: Lang[] = ['python', 'ts', 'go'];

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
  syncLessonId,
  defaultLang = 'python',
  lang: controlledLang,
  onLangChange,
}: {
  code: Record<Lang, string>;
  activeLine?: number;
  /** 表示言語に合わせて行番号を写すときの教材 ID。 */
  syncLessonId?: string;
  defaultLang?: Lang;
  /** 外から言語を指定する場合（共有 URL の復元など）。未指定なら内部状態で切り替える。 */
  lang?: Lang;
  onLangChange?: (lang: Lang) => void;
}) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const [internalLang, setLang] = useState<Lang>(defaultLang);
  const lang = controlledLang ?? internalLang;
  const shownActive = syncLessonId ? syncedLine(syncLessonId, activeLine, lang) : activeLine;
  const changeLang = (next: Lang) => {
    setLang(next);
    onLangChange?.(next);
  };
  const [copied, setCopied] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const lines = useMemo(() => code[lang].replace(/\n$/, '').split('\n'), [code, lang]);
  const highlighted = useMemo(
    () => lines.map((line) => highlightLine(line, lang)),
    [lines, lang],
  );

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // 実行中の行が画面外なら、コード欄の中だけをスクロールする。
  useEffect(() => {
    if (shownActive === undefined) return;
    const body = bodyRef.current;
    if (!body) return;
    const element = body.querySelector<HTMLElement>(`[data-line="${shownActive}"]`);
    if (!element) return;
    const top = element.offsetTop;
    const bottom = top + element.offsetHeight;
    if (top < body.scrollTop || bottom > body.scrollTop + body.clientHeight) {
      body.scrollTop = Math.max(0, top - body.clientHeight / 2);
    }
  }, [shownActive, lang]);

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
            onClick={() => changeLang(value)}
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
          aria-label={en ? `Copy ${LANG_LABEL[lang]} code` : `${LANG_LABEL[lang]} のコードをコピー`}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? (en ? 'Copied' : 'コピーしました') : en ? 'Copy' : 'コピー'}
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
        {highlighted.map((tokens, index) => {
          const lineNo = index + 1;
          const active = shownActive === lineNo;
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
                {tokens.map((token, tokenIndex) =>
                  token.cls === 'plain' ? (
                    token.text
                  ) : (
                    <span key={tokenIndex} className={`tok tok--${token.cls}`}>
                      {token.text}
                    </span>
                  ),
                )}
              </code>
            </div>
          );
        })}
      </div>

    </div>
  );
}

