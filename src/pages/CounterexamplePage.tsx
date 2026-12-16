import { useState } from "react";
import { NewTabLink } from "../components/NewTabLink"
import {
  COUNTEREXAMPLE_PATTERNS,
  type CounterexamplePattern,
} from "../data/counterexample";
import { useLocale } from "../i18n/useLocale";
import { COUNTEREXAMPLE_EN } from "../i18n/quiz/content-en";

export function CounterexamplePage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState(COUNTEREXAMPLE_PATTERNS[0].defaultInput);
  const [result, setResult] = useState<{
    naive: string;
    correct: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [broken, setBroken] = useState<Set<string>>(() => new Set());

  const pattern: CounterexamplePattern = COUNTEREXAMPLE_PATTERNS[index];
  const text = en ? COUNTEREXAMPLE_EN[pattern.id] : undefined;

  function select(next: number) {
    setIndex(next);
    setInput(COUNTEREXAMPLE_PATTERNS[next].defaultInput);
    setResult(null);
    setError("");
  }

  function run() {
    const output = pattern.run(input);
    if (!output) {
      setError(en ? "That input does not fit the format. Follow the example syntax." : "入力の形式が正しくありません。書式の例に合わせてください。");
      setResult(null);
      return;
    }
    setError("");
    setResult(output);
    if (output.naive !== output.correct) {
      setBroken((prev) => new Set(prev).add(pattern.id));
    }
  }

  function loadSample(sampleInput: string) {
    setInput(sampleInput);
    setResult(null);
    setError("");
  }

  const differs = result !== null && result.naive !== result.correct;

  return (
    <div className="shell">
      <div className="quiz">
        <header className="page-head">
          <p className="eyebrow">{en ? "Practice · Counterexamples" : "練習 · 反例"}</p>
          <h1>{en ? "Find the input that breaks the assumption" : "前提が崩れる入力を探す"}</h1>
          <p className="page-lead">
            {en
              ? "A naive solution can look right until an input breaks its assumption. Pick or edit an input and compare the two results."
              : "素朴な解法が正しく見えても、前提を破る入力では答えが変わります。入力を選ぶか書き換えて、2 つの結果を比べてください。"}
          </p>
          <div className="quiz-progress">
            <span>
              {en ? "Broken" : "破れた例"} {broken.size} / {COUNTEREXAMPLE_PATTERNS.length}
            </span>
            <span className="quiz-bar" aria-hidden="true">
              <span
                style={{
                  width: `${(broken.size / COUNTEREXAMPLE_PATTERNS.length) * 100}%`,
                }}
              />
            </span>
          </div>
        </header>

        <div className="quiz-card">
          <div className="complexity-badges">
            <span className="chip">{text?.title ?? pattern.title}</span>
          </div>

          <div className="compare-pair">
            <div>
              <span className="cell-note">{en ? "Naive solution" : "素朴な解法"}</span>
              <p className="mono">{text?.naiveName ?? pattern.naiveName}</p>
            </div>
            <div>
              <span className="cell-note">{en ? "Correct solution" : "正しい解法"}</span>
              <p className="mono">{text?.correctName ?? pattern.correctName}</p>
            </div>
          </div>

          <label className="quiz-context" htmlFor="counterexample-input">
            {en ? "Input — " : "入力 — "}
            {text?.format ?? pattern.format}
          </label>
          <textarea
            id="counterexample-input"
            className="counterexample-input"
            rows={3}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setResult(null);
              setError("");
            }}
          />

          <div className="quiz-result__actions">
            <button type="button" className="btn" onClick={run}>
              {en ? "Run and compare" : "実行して比べる"}
            </button>
            {pattern.samples.map((sample, position) => (
              <button
                key={sample.label}
                type="button"
                className="btn btn--ghost"
                onClick={() => loadSample(sample.input)}
              >
                {en ? "Example: " : "例: "}
                {text?.samples[position] ?? sample.label}
              </button>
            ))}
          </div>

          {error ? <p className="input-error">{error}</p> : null}

          {result ? (
            <div className="quiz-feedback" data-correct={differs}>
              <span className="quiz-feedback__verdict">
                {differs ? (en ? "The assumption broke" : "前提が崩れました") : en ? "No difference for this input" : "この入力では差が出ません"}
              </span>
              <div className="compare-results">
                <p>
                  <span className="cell-note">{en ? "Naive" : "素朴な解法"}</span>{" "}
                  <span className="mono">{result.naive}</span>
                </p>
                <p>
                  <span className="cell-note">{en ? "Correct" : "正しい解法"}</span>{" "}
                  <span className="mono">{result.correct}</span>
                </p>
              </div>
              {differs ? (
                <>
                  <p>{text?.explanation ?? pattern.explanation}</p>
                  <p>
                    <span className="cell-note">{en ? "Invariant that breaks" : "破れる不変条件"}</span>{" "}
                    {text?.invariant ?? pattern.invariant}
                  </p>
                </>
              ) : (
                <p>
                  {en
                    ? "Try another sample, or change a boundary or a sign."
                    : "別の入力（サンプルのうち差が出るもの）を試すか、境界や符号を変えてみてください。"}
                </p>
              )}
            </div>
          ) : null}

          <nav className="quiz-result__links" aria-label={en ? "Switch pattern" : "反例の切り替え"}>
            {COUNTEREXAMPLE_PATTERNS.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                className="btn btn--ghost"
                data-state={broken.has(item.id) ? "done" : undefined}
                aria-current={itemIndex === index ? "true" : undefined}
                onClick={() => select(itemIndex)}
              >
                {itemIndex + 1}. {(COUNTEREXAMPLE_EN[item.id]?.title ?? item.title).slice(0, 18)}
              </button>
            ))}
          </nav>
        </div>

        <p className="quiz-context">
          {en ? "Related: " : "関連: "}
          <NewTabLink to="/lessons?category=search-stack">{en ? "Binary search and intervals" : "二分探索と区間"}</NewTabLink>{" "}
          {en ? "·" : "・"} <NewTabLink to="/lessons?category=graph-tree">{en ? "Shortest paths" : "グラフの最短経路"}</NewTabLink> ・{" "}
          <NewTabLink to="/lessons?category=dp-backtracking">{en ? "Dynamic programming" : "動的計画法"}</NewTabLink>
        </p>
      </div>
    </div>
  );
}
