import { useState } from "react";
import { Link } from "react-router-dom";
import {
  COUNTEREXAMPLE_PATTERNS,
  type CounterexamplePattern,
} from "../data/counterexample";

export function CounterexamplePage() {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState(COUNTEREXAMPLE_PATTERNS[0].defaultInput);
  const [result, setResult] = useState<{
    naive: string;
    correct: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [broken, setBroken] = useState<Set<string>>(() => new Set());

  const pattern: CounterexamplePattern = COUNTEREXAMPLE_PATTERNS[index];

  function select(next: number) {
    setIndex(next);
    setInput(COUNTEREXAMPLE_PATTERNS[next].defaultInput);
    setResult(null);
    setError("");
  }

  function run() {
    const output = pattern.run(input);
    if (!output) {
      setError("入力の形式が正しくありません。書式の例に合わせてください。");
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
          <p className="eyebrow">練習 · 反例</p>
          <h1>前提が崩れる入力を探す</h1>
          <p className="page-lead">
            素朴な解法が正しく見えても、前提を破る入力では答えが変わります。入力を選ぶか書き換えて、2
            つの結果を比べてください。
          </p>
          <div className="quiz-progress">
            <span>
              破れた例 {broken.size} / {COUNTEREXAMPLE_PATTERNS.length}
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
            <span className="chip">{pattern.title}</span>
          </div>

          <div className="compare-pair">
            <div>
              <span className="cell-note">素朴な解法</span>
              <p className="mono">{pattern.naiveName}</p>
            </div>
            <div>
              <span className="cell-note">正しい解法</span>
              <p className="mono">{pattern.correctName}</p>
            </div>
          </div>

          <label className="quiz-context" htmlFor="counterexample-input">
            入力 — {pattern.format}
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
              実行して比べる
            </button>
            {pattern.samples.map((sample) => (
              <button
                key={sample.label}
                type="button"
                className="btn btn--ghost"
                onClick={() => loadSample(sample.input)}
              >
                例: {sample.label}
              </button>
            ))}
          </div>

          {error ? <p className="input-error">{error}</p> : null}

          {result ? (
            <div className="quiz-feedback" data-correct={differs}>
              <span className="quiz-feedback__verdict">
                {differs ? "前提が崩れました" : "この入力では差が出ません"}
              </span>
              <div className="compare-results">
                <p>
                  <span className="cell-note">素朴な解法</span>{" "}
                  <span className="mono">{result.naive}</span>
                </p>
                <p>
                  <span className="cell-note">正しい解法</span>{" "}
                  <span className="mono">{result.correct}</span>
                </p>
              </div>
              {differs ? (
                <>
                  <p>{pattern.explanation}</p>
                  <p>
                    <span className="cell-note">破れる不変条件</span>{" "}
                    {pattern.invariant}
                  </p>
                </>
              ) : (
                <p>
                  別の入力（サンプルのうち差が出るもの）を試すか、境界や符号を変えてみてください。
                </p>
              )}
            </div>
          ) : null}

          <nav className="quiz-result__links" aria-label="反例の切り替え">
            {COUNTEREXAMPLE_PATTERNS.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                className="btn btn--ghost"
                data-state={broken.has(item.id) ? "done" : undefined}
                aria-current={itemIndex === index ? "true" : undefined}
                onClick={() => select(itemIndex)}
              >
                {itemIndex + 1}. {item.title.slice(0, 12)}
              </button>
            ))}
          </nav>
        </div>

        <p className="quiz-context">
          関連: <Link to="/lessons?category=search-stack">二分探索と区間</Link>{" "}
          ・ <Link to="/lessons?category=graph-tree">グラフの最短経路</Link> ・{" "}
          <Link to="/lessons?category=dp-backtracking">動的計画法</Link>
        </p>
      </div>
    </div>
  );
}
