import { useArrowKeys } from "../hooks/useArrowKeys";
import { NewTabLink } from "../components/NewTabLink"
import { useMemo, useState } from "react";
import { patternText } from '../i18n/patterns';
import { Link } from "react-router-dom";
import { BUG_CHALLENGES, STEP_LIMIT, runGuarded, type BugChallenge } from "../data/bugs";
import { useReview } from "../hooks/useReview";
import { useLocale } from "../i18n/useLocale";
import { BUGS_EN } from "../i18n/quiz/bugs-en";
import "../styles/tools.css";

function resultText(result: ReturnType<typeof runGuarded>, en: boolean): string {
  if (result.ok) return result.output as string;
  if (result.error === "step-limit")
    return en ? `Stopped at the step limit (${STEP_LIMIT.toLocaleString()} steps)` : `ステップ上限（${STEP_LIMIT.toLocaleString()} 回）で停止しました`;
  return en ? "Stopped with a runtime error" : "実行時エラーで停止しました";
}

export function BugsQuizPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const [index, setIndex] = useState(0);
  const challenge: BugChallenge = BUG_CHALLENGES[index];
  const text = en ? BUGS_EN[challenge.id] : undefined;
  const [line, setLine] = useState<number | null>(null);
  const [fixIndex, setFixIndex] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hint, setHint] = useState("");
  const [revealed, setRevealed] = useState(false);
  const { record } = useReview();

  const lines = useMemo(() => challenge.code.split("\n"), [challenge]);
  const broken = useMemo(
    () => (revealed ? runGuarded(challenge.broken, challenge.failingInput) : null),
    [challenge, revealed]
  );
  const fixed = useMemo(
    () => (revealed ? runGuarded(challenge.fixed, challenge.failingInput) : null),
    [challenge, revealed]
  );

  const selectLine = (value: number) => {
    if (revealed) return;
    setLine(value);
    setHint("");
  };

  const check = () => {
    if (line === null || fixIndex === null) {
      setHint(en ? "Pick the line to change and a fix candidate." : "修正する行と修正候補を選んでください。");
      return;
    }
    if (line !== challenge.buggyLine) {
      setAttempts((value) => value + 1);
      setHint(
        en
          ? `Line ${line} still works for this input. Look for another line.`
          : `${line} 行目はこの入力でも正しく動いています。別の行を探してください。`
      );
      return;
    }
    if (!challenge.fixes[fixIndex].correct) {
      setAttempts((value) => value + 1);
      setHint(
        en
          ? "That fix cannot handle the failing input. Try again."
          : "その修正候補では、失敗入力を正しく処理できません。もう一度選んでください。"
      );
      return;
    }
    setRevealed(true);
    setHint("");
    record({
      questionId: `bugs:${challenge.id}`,
      lessonId: challenge.lessonIds[0] ?? "",
      category: "バグ修正",
      correct: true,
      variant: challenge.id,
    });
  };

  const next = () => {
    setIndex((value) => (value + 1) % BUG_CHALLENGES.length);
    setLine(null);
    setFixIndex(null);
    setAttempts(0);
    setHint("");
    setRevealed(false);
  };

  const prev = () => {
    setIndex((value) => (value - 1 + BUG_CHALLENGES.length) % BUG_CHALLENGES.length);
    setLine(null);
    setFixIndex(null);
    setAttempts(0);
    setHint("");
    setRevealed(false);
  };

  useArrowKeys({ next, prev });

  return (
    <div className="shell bugs">
      <header className="page-head">
        <p className="page-head__eyebrow">QUIZ</p>
        <h1>{en ? "Fix the bug" : "バグ修正チャレンジ"}</h1>
        <p className="page-head__lead">
          {en
            ? "Read the broken implementation, then pick the line to change and a fix. When you are right, you see the traces for the failing input, why the fix works, and a counterexample."
            : "壊れた実装を読み、修正する行と修正候補を選んでください。正解すると、失敗入力での正常版と異常版のトレース、正解理由、反例を見られます。"}
        </p>
        <p className="page-head__meta">
          {index + 1} / {BUG_CHALLENGES.length} {en ? "·" : "・"} {text?.category ?? challenge.category} {en ? "·" : "・"}{" "}
          {patternText(text?.pattern ?? challenge.pattern, Boolean(en))}
        </p>
      </header>

      <section className="bugs__task">
        <h2>{text?.title ?? challenge.title}</h2>
        <p>{text?.prompt ?? challenge.prompt}</p>
      </section>

      <section className="bugs__code" aria-label={en ? "Code with a bug" : "バグを含むコード"}>
        {lines.map((code, position) => (
          <button
            key={`${challenge.id}-${position}`}
            type="button"
            className={`bugs__line${line === position + 1 ? " bugs__line--selected" : ""}`}
            onClick={() => selectLine(position + 1)}
            aria-pressed={line === position + 1}
            disabled={revealed}
          >
            <span className="bugs__lineno">{position + 1}</span>
            <code>{code || " "}</code>
          </button>
        ))}
      </section>

      <section className="bugs__fixes" aria-label={en ? "Fix candidates" : "修正候補"}>
        <h2>{en ? "Fix candidates" : "修正候補"}</h2>
        {line === null ? (
          <p className="bugs__hint">{en ? "First pick the line to change." : "まず、修正する行をコードから選んでください。"}</p>
        ) : (
          <div
            className="bugs__options"
            role="radiogroup"
            aria-label={en ? `Fix candidates for line ${line}` : `${line} 行目の修正候補`}
          >
            {challenge.fixes.map((fix, position) => (
              <button
                key={position}
                type="button"
                role="radio"
                aria-checked={fixIndex === position}
                className={`bugs__option${fixIndex === position ? " bugs__option--selected" : ""}`}
                onClick={() => {
                  if (revealed) return;
                  setFixIndex(position);
                  setHint("");
                }}
                disabled={revealed}
              >
                <code>{fix.code}</code>
              </button>
            ))}
          </div>
        )}
      </section>

      {hint && <p className="bugs__hint bugs__hint--warn">{hint}</p>}
      {attempts >= 2 && !revealed && (
        <p className="bugs__hint">
          {en ? (
            <>
              Hint: the failing input is <code>{challenge.failingInput}</code>. Ask whether the code can process it to the end.
            </>
          ) : (
            <>
              ヒント: 失敗入力は <code>{challenge.failingInput}</code> です。この入力を最後まで処理できるかを考えてください。
            </>
          )}
        </p>
      )}

      {!revealed ? (
        <button type="button" className="button" onClick={check}>
          {en ? "Run this fix" : "この修正で実行する"}
        </button>
      ) : (
        <>
          <section className="bugs__result" aria-live="polite">
            <p>
              <strong>{en ? "Failing input:" : "失敗入力:"}</strong> <code>{challenge.failingInput}</code>
              {en ? " (expected " : "（期待値 "}
              <code>{challenge.expected}</code>
              {en ? ")" : "）"}
            </p>
            <div className="bugs__compare">
              <div>
                <h3>{en ? "Broken version" : "壊れた版"}</h3>
                <p className={broken?.ok ? "bugs__ok" : "bugs__ng"}>{broken ? resultText(broken, en) : ""}</p>
                <ol>{broken?.trace.map((note, position) => <li key={position}>{note}</li>)}</ol>
              </div>
              <div>
                <h3>{en ? "Fixed version" : "直した版"}</h3>
                <p className={fixed?.ok && fixed.output === challenge.expected ? "bugs__ok" : "bugs__ng"}>
                  {fixed ? resultText(fixed, en) : ""}
                </p>
                <ol>{fixed?.trace.map((note, position) => <li key={position}>{note}</li>)}</ol>
              </div>
            </div>
            <p className="bugs__why"><strong>{en ? "Why it works:" : "正解理由:"}</strong> {text?.why ?? challenge.why}</p>
            <p className="bugs__why"><strong>{en ? "Counterexample:" : "反例:"}</strong> {text?.counterexample ?? challenge.counterexample}</p>
            {challenge.lessonIds.length > 0 && (
              <p className="bugs__why">
                <strong>{en ? "Related lessons:" : "関連図版:"}</strong>{" "}
                {challenge.lessonIds.map((id) => (
                  <NewTabLink key={id} to={`/lessons/${id}`}>{id}</NewTabLink>
                ))}
              </p>
            )}
          </section>
          <div className="bugs__actions">
            <button type="button" className="button" onClick={next}>{en ? "Next bug" : "次のバグ"}</button>
            <Link className="button button--ghost" to="/quiz">{en ? "All quizzes" : "クイズ一覧へ"}</Link>
          </div>
        </>
      )}
    </div>
  );
}
