import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CASE_STUDIES, type CaseEvidence } from "../data/cases";
import { LESSONS } from "../lessons";

const CATEGORY_LABELS: Record<string, string> = {
  "array-string": "配列・文字列",
  "graph-tree": "グラフ・木",
  "search-stack": "探索・スタック",
  "dp-memo": "動的計画法",
  "math-bit": "数学・ビット",
  patterns: "定番パターン",
};

const lessonTitle = (id: string) =>
  LESSONS.find((lesson) => lesson.id === id)?.title ?? id;

const evidenceLabel = (evidence: CaseEvidence) =>
  evidence.kind === "documented" ? "実在の採用例" : "架空の例（設計演習）";

export function CasesPage() {
  const [kind, setKind] = useState<"all" | "documented" | "fictional">("all");
  const [query, setQuery] = useState("");

  const cases = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return CASE_STUDIES.filter((item) => {
      if (kind !== "all" && item.evidence.kind !== kind) return false;
      if (needle === "") return true;
      return [
        item.title,
        item.pattern,
        item.problem,
        item.why,
        ...item.constraints,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [kind, query]);

  const documented = CASE_STUDIES.filter(
    (item) => item.evidence.kind === "documented",
  ).length;

  return (
    <div className="shell">
      <header className="page-head">
        <p className="eyebrow">USE CASES</p>
        <h1>実務での使いどころ</h1>
        <p className="page-head__lead">
          教材のパターンが現場でどう使われるかを、課題・制約・採用理由・代替案・計算量・動くコードで並べています。
          実在の採用例と架空の設計演習は区別して表示します。
        </p>
        <p className="page-head__meta">
          {CASE_STUDIES.length} 事例のうち、公開資料で確認できる採用例が{" "}
          {documented} 件、設計演習が {CASE_STUDIES.length - documented}{" "}
          件です。
        </p>
      </header>

      <section className="cases-controls" aria-label="事例の絞り込み">
        <div className="cases-filters">
          {(
            [
              ["all", "すべて"],
              ["documented", "実在の採用例"],
              ["fictional", "架空の設計演習"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className="chip chip--button"
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="cases-search">
          <span className="visually-hidden">事例を検索</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="パターン・課題で絞る（例: レート制限）"
          />
        </label>
      </section>

      <p className="cases-count" role="status" aria-live="polite">
        {cases.length} 件
      </p>

      {cases.length === 0 ? (
        <p className="empty-note">
          条件に合う事例がありません。検索語を変えてください。
        </p>
      ) : (
        <ul className="cases-list">
          {cases.map((item) => (
            <li key={item.id} className="case-card">
              <article aria-labelledby={`case-${item.id}`}>
                <div className="case-card__meta">
                  <span className="chip">{item.pattern}</span>
                  <span className="chip chip--ghost">
                    {CATEGORY_LABELS[item.category] ?? item.category}
                  </span>
                  <span
                    className={`chip ${item.evidence.kind === "documented" ? "chip--green" : ""}`}
                  >
                    {evidenceLabel(item.evidence)}
                  </span>
                </div>
                <h2 className="case-card__title" id={`case-${item.id}`}>
                  {item.title}
                </h2>
                <p className="case-card__problem">{item.problem}</p>

                <div className="case-card__body">
                  <dl className="case-card__facts">
                    <dt>制約</dt>
                    <dd>
                      <ul>
                        {item.constraints.map((constraint) => (
                          <li key={constraint}>{constraint}</li>
                        ))}
                      </ul>
                    </dd>
                    <dt>採用理由</dt>
                    <dd>{item.why}</dd>
                    <dt>代替案</dt>
                    <dd>
                      <ul>
                        {item.alternatives.map((alternative) => (
                          <li key={alternative}>{alternative}</li>
                        ))}
                      </ul>
                    </dd>
                    <dt>計算量</dt>
                    <dd>
                      <code>{item.complexity}</code>
                    </dd>
                  </dl>

                  <div className="case-card__code">
                    <pre
                      tabIndex={0}
                      role="region"
                      aria-label={`${item.title} のコード例`}
                    >
                      <code>{item.code}</code>
                    </pre>
                    <p className="case-card__example">
                      例: <code>{item.examples[0].input}</code> →{" "}
                      <strong>{item.examples[0].expected}</strong>
                    </p>
                  </div>
                </div>

                <div className="case-card__foot">
                  <div className="case-card__links">
                    <span>関連する図版</span>
                    {item.lessonIds.length === 0 ? (
                      <span className="muted">未収録（教材化の候補）</span>
                    ) : (
                      item.lessonIds.map((id) => (
                        <Link key={id} to={`/lessons/${id}`}>
                          {lessonTitle(id)}
                        </Link>
                      ))
                    )}
                  </div>
                  {item.evidence.kind === "documented" && item.evidence.url ? (
                    <a
                      href={item.evidence.url}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {item.evidence.label} ↗
                    </a>
                  ) : (
                    <span className="muted">{item.evidence.label}</span>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
