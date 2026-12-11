import type { Lang } from '../engine/lesson';

/**
 * 共有 URL の形式バージョン。互換性を壊す変更のときだけ上げる。
 * 未知のバージョンは「共有状態を無視する」だけで、教材ページ自体は通常どおり開く。
 */
export const SHARE_VERSION = 1;

/** 共有する入力の上限（復号後の文字数）。これを超える入力は URL に入れない。 */
export const SHARE_MAX_INPUT = 1200;

/** 共有 URL に載せる状態。学習履歴や個人情報は含めない。 */
export interface ShareState {
  input: string;
  step: number;
  lang: Lang;
}

export interface ParsedShare {
  /** 復元できた状態（版が違う・壊れている場合は undefined） */
  state?: ShareState;
  /** 無視した理由（画面に出す） */
  ignored: string[];
}

const LANGS: Lang[] = ['ts', 'python', 'go'];

function isLang(value: string): value is Lang {
  return (LANGS as string[]).includes(value);
}

/** UTF-8 文字列を base64url にする（URL で安全に運ぶため）。 */
export function encodeInput(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** base64url を UTF-8 文字列に戻す。不正なら null。 */
export function decodeInput(value: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** 教材ページの共有 URL を作る。base は `https://example.com/algo-patterns/` のような公開パス。 */
export function buildShareUrl(base: string, lessonId: string, state: ShareState): string {
  const params = new URLSearchParams();
  params.set('v', String(SHARE_VERSION));
  params.set('i', encodeInput(state.input));
  params.set('s', String(Math.max(0, Math.round(state.step))));
  params.set('l', state.lang);
  return `${base}#/lessons/${encodeURIComponent(lessonId)}?${params.toString()}`;
}

/**
 * 現在の URL のクエリから共有状態を復元する。
 * traceLength で再生位置を丸める（教材が更新されてステップ数が減っていても壊れない）。
 */
export function parseShare(search: string, traceLength: number): ParsedShare {
  const params = new URLSearchParams(search);
  const ignored: string[] = [];
  const version = Number(params.get('v'));

  if (!params.has('v') && !params.has('i')) return { ignored };
  if (version !== SHARE_VERSION) {
    return { ignored: ['この共有リンクは古い形式のため、入力と再生位置は復元しませんでした。'] };
  }

  const encoded = params.get('i');
  let input: string | undefined;
  if (encoded) {
    const decoded = decodeInput(encoded);
    input = decoded ?? undefined;
    if (decoded === null) {
      ignored.push('共有リンクの入力が壊れていたため、既定の入力を使っています。');
    } else if (decoded.length > SHARE_MAX_INPUT) {
      input = undefined;
      ignored.push('共有リンクの入力が長すぎるため、既定の入力を使っています。');
    }
  }

  const rawStep = Number(params.get('s'));
  const step =
    Number.isInteger(rawStep) && rawStep >= 0
      ? Math.min(rawStep, Math.max(0, traceLength - 1))
      : undefined;

  const rawLang = params.get('l') ?? '';
  const lang = isLang(rawLang) ? rawLang : undefined;

  if (!input && step === undefined && !lang) return { ignored };
  return {
    state: { input: input ?? '', step: step ?? 0, lang: lang ?? 'python' },
    ignored,
  };
}

/** 共有ダイアログに出す「含まれるデータ」の説明。 */
export function shareContents(state: ShareState, traceLength: number, locale: 'ja' | 'en' = 'ja'): string[] {
  const preview =
    state.input.length > 60 ? `${state.input.slice(0, 60)}…` : state.input;
  const step = Math.min(state.step + 1, Math.max(1, traceLength));
  const total = Math.max(1, traceLength);
  const lang = state.lang === 'ts' ? 'TypeScript' : state.lang === 'python' ? 'Python' : 'Go';
  if (locale === 'en') {
    return [
      `Input: ${preview} (${state.input.length} chars)`,
      `Step: STEP ${step} / ${total}`,
      `Language: ${lang}`,
      'No learning history or personal data is included.',
    ];
  }
  return [
    `入力: ${preview}（${state.input.length} 文字）`,
    `再生位置: STEP ${step} / ${total}`,
    `言語: ${lang}`,
    '学習履歴・個人情報は含みません。',
  ];
}
