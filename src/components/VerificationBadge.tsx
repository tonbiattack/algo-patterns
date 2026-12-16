import { NewTabLink } from './NewTabLink'
import type { Lesson } from '../engine/lesson';
import { EXEC_EXCLUDED_REASONS, EXEC_VERIFIED } from '../data/verification';
import { useLocale } from '../i18n/useLocale';

/**
 * 図版ごとの検証状態。実行テストの対象かどうかと、境界値照合の件数を出す。
 * 対象外の図版は「未検証」と受け取られないよう、何を確かめていないかを明記する。
 */
export function VerificationBadge({ lesson }: { lesson: Lesson }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const verified = EXEC_VERIFIED.has(lesson.id);
  const reason = EXEC_EXCLUDED_REASONS[lesson.id];

  return (
    <p className="verify-badge" data-verified={verified}>
      <span className="verify-badge__mark">{verified ? (en ? 'Execution-checked' : '実行照合済み') : en ? 'Presets only' : '境界値のみ'}</span>
      <span className="verify-badge__text">
        {en
          ? `${lesson.cases.length} preset cases checked in CI.${verified ? ' TypeScript, Python and Go runs match the trace.' : ' 3-language execution is not checked.'}`
          : `境界値・プリセット ${lesson.cases.length} ケースを CI で照合${verified ? '。TS / Python / Go のコード実行もトレースと一致' : '。3 言語の実行一致は未確認'}`}
      </span>
      <NewTabLink to="/verification" title={reason}>
        {en ? 'How it is checked' : verified ? '検証方法' : '理由と範囲'}
      </NewTabLink>
    </p>
  );
}
