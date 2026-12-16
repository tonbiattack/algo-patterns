import { useEffect, useMemo, useRef, useState } from "react";
import { NewTabLink } from "../components/NewTabLink"
import { useSearchParams } from "react-router-dom";
import { getLesson } from "../lessons";
import type { Difficulty } from "../engine/lesson";
import { useReview } from "../hooks/useReview";
import { useLocale } from "../i18n/useLocale";
import { ArrowRight, Rewind } from "../components/icons";
import {
  GENERATED_CATEGORIES,
  GENERATED_ROUND_SIZE,
  buildGeneratedRound,
  generatedFiltersFromSearch,
  type GeneratedCategory,
} from "../data/generated-quiz";
import { parseSeed } from "../data/random-quiz";

const STORAGE_KEY = "algo-patterns:quiz:generated:v1";

const DIFFICULTY_LABEL: Record<Difficulty, { ja: string; en: string }> = {
  basic: { ja: "基本", en: "Basic" },
  intermediate: { ja: "標準", en: "Intermediate" },
  advanced: { ja: "発展", en: "Advanced" },
};

interface SavedSession {
  seed: number;
  category: GeneratedCategory | "all";
  difficulty: Difficulty | "all";
  index: number;
  answers: Record<string, string>;
  finished: boolean;
}

function readSession(): SavedSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedSession) : null;
  } catch {
    return null;
  }
}

function writeSession(session: SavedSession) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // 保存できなくても、そのセッションの進行は続ける。
  }
}

function randomSeed() {
  return Math.floor(Math.random() * 1_000_000_000);
}

export function GeneratedQuizPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const [params, setParams] = useSearchParams();
  const seed = parseSeed(params.get("seed"));
  const filters = useMemo(() => generatedFiltersFromSearch(`?${params.toString()}`), [params]);
  const { record } = useReview();

  const questions = useMemo(
    () => (seed === null ? [] : buildGeneratedRound(filters, seed)),
    [seed, filters]
  );

  const [initialSession] = useState<SavedSession | null>(readSession);
  const [index, setIndex] = useState(() => {
    const session = initialSession;
    return session && session.seed === seed && session.category === filters.category && session.difficulty === filters.difficulty
      ? Math.min(session.index, GENERATED_ROUND_SIZE - 1)
      : 0;
  });
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const session = initialSession;
    return session && session.seed === seed ? session.answers : {};
  });
  const [finished, setFinished] = useState(() => {
    const session = initialSession;
    return session && session.seed === seed ? session.finished : false;
  });
  const [seedDraft, setSeedDraft] = useState(String(seed ?? randomSeed()));
  const [copied, setCopied] = useState(false);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  const question = questions[index];
  const pickedId = question ? answers[question.id] ?? null : null;
  const answered = pickedId !== null;
  const correct = question && pickedId ? pickedId === question.answerId : false;
  const score = questions.filter((item) => answers[item.id] === item.answerId).length;

  useEffect(() => {
    if (seed === null) {
      const next = new URLSearchParams(params);
      next.set("seed", String(randomSeed()));
      setParams(next, { replace: true });
    }
  }, [seed, params, setParams]);

  useEffect(() => {
    if (seed === null) return;
    writeSession({ seed, category: filters.category, difficulty: filters.difficulty, index, answers, finished });
  }, [seed, filters.category, filters.difficulty, index, answers, finished]);

  useEffect(() => {
    if (answered) feedbackRef.current?.focus();
  }, [answered]);

  const start = (nextSeed: number, nextCategory = filters.category, nextDifficulty = filters.difficulty) => {
    const next = new URLSearchParams();
    next.set("seed", String(nextSeed));
    if (nextCategory !== "all") next.set("genCategory", nextCategory);
    if (nextDifficulty !== "all") next.set("genDifficulty", nextDifficulty);
    setIndex(0);
    setAnswers({});
    setFinished(false);
    setCopied(false);
    setSeedDraft(String(nextSeed));
    setParams(next, { replace: true });
  };

  const choose = (choiceId: string) => {
    if (!question || answered) return;
    const isRight = choiceId === question.answerId;
    record({
      questionId: `generated:${question.id}`,
      lessonId: question.lessonId,
      category: "自動生成",
      correct: isRight,
      variant: String(question.version),
    });
    setAnswers((current) => ({ ...current, [question.id]: choiceId }));
  };

  const advance = () => {
    if (!question) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    setFinished(true);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (finished || !question) return;
      if (event.key >= "1" && event.key <= "9") {
        const choice = question.choices[Number(event.key) - 1];
        if (choice) {
          event.preventDefault();
          choose(choice.id);
        }
      } else if (event.key === "Enter" && answered) {
        event.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, question, answered, index, answers]);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (seed === null || questions.length === 0) {
    return (
      <main className="shell page quiz-page">
        <h1 className="page-head__title">{en ? "Generated quiz" : "条件を自動生成するクイズ"}</h1>
        <p className="page-head__lead">
          {en ? "Preparing the questions…" : "問題を準備しています…"}
        </p>
        <button type="button" className="btn btn--primary" onClick={() => start(randomSeed())}>
          {en ? "Start with a new seed" : "新しい seed で始める"}
        </button>
      </main>
    );
  }

  if (finished) {
    return (
      <main className="shell page quiz-page">
        <div className="quiz-head">
          <h1 className="page-head__title">{en ? "Generated quiz result" : "自動生成クイズの結果"}</h1>
          <p className="page-head__lead">
            {en
              ? `Seed ${seed}: ${score} / ${questions.length} correct`
              : `seed ${seed} で ${questions.length} 問中 ${score} 問正解`}
          </p>
        </div>
        <div className="quiz-result">
          <p className="quiz-result__score">
            {score} / {questions.length}
          </p>
          <p className="quiz-result__note">
            {en
              ? "The same seed always produces the same questions. Share the URL to challenge someone else."
              : "同じ seed なら同じ問題になります。URL を共有すると、同じ問題で試せます。"}
          </p>
          <div className="quiz-actions">
            <button type="button" className="btn btn--primary" onClick={() => start(seed)}>
              {en ? "Retry this seed" : "同じ seed でもう一度"}
            </button>
            <button type="button" className="btn" onClick={() => start(randomSeed())}>
              {en ? "New seed" : "新しい seed"}
            </button>
            <button type="button" className="btn" onClick={share}>
              {copied ? (en ? "Copied" : "コピーしました") : en ? "Copy share URL" : "共有 URL をコピー"}
            </button>
          </div>
          <p className="quiz-seed">
            {en ? "Seed" : "seed"}: <code>{seed}</code>
          </p>
        </div>
      </main>
    );
  }

  const categoryLabel = GENERATED_CATEGORIES.find((item) => item.id === question.category)?.label;
  const lesson = getLesson(question.lessonId);

  return (
    <main className="shell page quiz-page">
      <div className="quiz-head">
        <p className="quiz-kicker">
          {en ? `Question ${index + 1} of ${questions.length}` : `${questions.length} 問中 ${index + 1} 問目`}
        </p>
        <h1 className="page-head__title">{en ? "Generated quiz" : "条件を自動生成するクイズ"}</h1>
        <p className="page-head__lead">
          {en
            ? "Each question is generated from a seed: same seed, same questions."
            : "問題そのものを seed から生成します。同じ seed なら同じ問題になります。"}
        </p>
      </div>

      <div className="quiz-toolbar">
        <label className="quiz-field">
          <span className="quiz-field__label">{en ? "Category" : "カテゴリ"}</span>
          <select
            className="quiz-select"
            value={filters.category}
            onChange={(event) => start(seed, event.target.value as GeneratedCategory | "all")}
          >
            <option value="all">{en ? "All categories" : "すべてのカテゴリ"}</option>
            {GENERATED_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label[locale]}
              </option>
            ))}
          </select>
        </label>
        <label className="quiz-field">
          <span className="quiz-field__label">{en ? "Difficulty" : "難易度"}</span>
          <select
            className="quiz-select"
            value={filters.difficulty}
            onChange={(event) => start(seed, filters.category, event.target.value as Difficulty | "all")}
          >
            <option value="all">{en ? "All levels" : "すべての難易度"}</option>
            {(["basic", "intermediate", "advanced"] as Difficulty[]).map((level) => (
              <option key={level} value={level}>
                {DIFFICULTY_LABEL[level][locale]}
              </option>
            ))}
          </select>
        </label>
        <label className="quiz-field">
          <span className="quiz-field__label">{en ? "Seed" : "seed"}</span>
          <input
            className="quiz-input"
            value={seedDraft}
            onChange={(event) => setSeedDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") start(parseSeed(seedDraft) ?? randomSeed());
            }}
          />
        </label>
        <button type="button" className="btn" onClick={() => start(parseSeed(seedDraft) ?? randomSeed())}>
          {en ? "Start" : "開始"}
        </button>
      </div>

      <article className="quiz-card" aria-live="polite">
        <div className="quiz-meta">
          <span className="quiz-chip">{categoryLabel ? categoryLabel[locale] : question.category}</span>
          <span className="quiz-chip">{DIFFICULTY_LABEL[question.difficulty][locale]}</span>
          {lesson ? (
            <NewTabLink className="quiz-chip quiz-chip--link" to={`/lessons/${lesson.id}`}>
              {en ? "Related lesson" : "関連教材"}
            </NewTabLink>
          ) : null}
        </div>
        <p className="quiz-prompt">{question.prompt[locale]}</p>
        <ol className="quiz-options">
          {question.choices.map((choice, choiceIndex) => {
            const state = !answered ? "idle" : choice.id === question.answerId ? "correct" : choice.id === pickedId ? "wrong" : "idle";
            return (
              <li key={choice.id}>
                <button
                  type="button"
                  className="quiz-option"
                  data-state={state}
                  aria-pressed={choice.id === pickedId}
                  onClick={() => choose(choice.id)}
                  disabled={answered}
                >
                  <span className="quiz-option__key">{choiceIndex + 1}</span>
                  <span className="quiz-option__label">{choice.label[locale]}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {answered ? (
          <div className="quiz-feedback" ref={feedbackRef} tabIndex={-1} role="status">
            <p className="quiz-feedback__result" data-correct={correct}>
              {correct ? (en ? "Correct" : "正解") : en ? "Incorrect" : "不正解"}
            </p>
            <p className="quiz-feedback__text">{question.explanation[locale]}</p>
            {question.trace.length > 0 ? (
              <ol className="quiz-trace">
                {question.trace.map((line, lineIndex) => (
                  <li key={lineIndex}>{line[locale]}</li>
                ))}
              </ol>
            ) : null}
            <div className="quiz-actions">
              <button type="button" className="btn btn--primary" onClick={advance}>
                {index < questions.length - 1 ? (en ? "Next question" : "次の問題") : en ? "See result" : "結果を見る"}
                <ArrowRight />
              </button>
              <button type="button" className="btn" onClick={() => start(seed)}>
                <Rewind /> {en ? "Restart" : "最初から"}
              </button>
            </div>
          </div>
        ) : (
          <p className="quiz-hint">
            {en ? "Press 1–4 to answer, Enter to continue." : "1〜4 キーで回答、Enter で次へ。"}
          </p>
        )}
      </article>

      <p className="quiz-seed">
        {en ? "Seed" : "seed"}: <code>{seed}</code> ·{" "}
        <button type="button" className="link-button" onClick={share}>
          {copied ? (en ? "Copied" : "コピーしました") : en ? "Copy share URL" : "共有 URL をコピー"}
        </button>
      </p>
    </main>
  );
}

