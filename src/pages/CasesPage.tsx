import { useMemo, useState } from "react";
import { NewTabLink } from "../components/NewTabLink"
import { CASE_STUDIES, type CaseEvidence } from "../data/cases";
import { LESSONS } from "../lessons";
import { useLocale } from "../i18n/useLocale";
import { LESSON_EN } from "../i18n/lessons.en";
import { patternText } from "../i18n/patterns";
import { CASES_COMPLEXITY_EN, CASES_EN, EVIDENCE_EN } from "../i18n/cases-en";

const CATEGORY_LABELS: Record<string, string> = {
  "array-string": "配列・文字列",
  "graph-tree": "グラフ・木",
  "search-stack": "探索・スタック",
  "dp-memo": "動的計画法",
  "math-bit": "数学・ビット",
  patterns: "定番パターン",
};

const CATEGORY_LABELS_EN: Record<string, string> = {
  "array-string": "Arrays & strings",
  "graph-tree": "Graphs & trees",
  "search-stack": "Search & stacks",
  "dp-memo": "Dynamic programming",
  "math-bit": "Math & bits",
  patterns: "Classic patterns",
};

const lessonTitle = (id: string, en: boolean) =>
  (en ? LESSON_EN[id]?.title : undefined) ??
  LESSONS.find((lesson) => lesson.id === id)?.title ??
  id;

const evidenceLabel = (evidence: CaseEvidence, en: boolean) =>
  evidence.kind === "documented"
    ? en
      ? "Documented use"
      : "実在の採用例"
    : en
      ? "Fictional exercise"
      : "架空の例（設計演習）";

export function CasesPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const [kind, setKind] = useState<"all" | "documented" | "fictional">("all");
  const [query, setQuery] = useState("");

  const cases = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return CASE_STUDIES.filter((item) => {
      if (kind !== "all" && item.evidence.kind !== kind) return false;
      if (needle === "") return true;
      const text = en ? CASES_EN[item.id] : undefined;
      return [
        text?.title ?? item.title,
        text?.pattern ?? item.pattern,
        text?.problem ?? item.problem,
        text?.why ?? item.why,
        ...(text?.constraints ?? item.constraints),
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [en, kind, query]);

  const documented = CASE_STUDIES.filter(
    (item) => item.evidence.kind === "documented",
  ).length;

  return (
    <div className="shell">
      <header className="page-head">
        <p className="eyebrow">USE CASES</p>
        <h1>{en ? "Where the patterns are used" : "実務での使いどころ"}</h1>
        <p className="page-head__lead">
          {en
            ? "How each lesson pattern shows up in practice: the problem, the constraints, why it was chosen, the alternatives, the cost and working code. Documented uses and fictional exercises are labelled separately."
            : "教材のパターンが現場でどう使われるかを、課題・制約・採用理由・代替案・計算量・動くコードで並べています。実在の採用例と架空の設計演習は区別して表示します。"}
        </p>
        <p className="page-head__meta">
          {en
            ? CASE_STUDIES.length + " cases: " + documented + " documented uses and " + (CASE_STUDIES.length - documented) + " exercises."
            : CASE_STUDIES.length + " 事例のうち、公開資料で確認できる採用例が " + documented + " 件、設計演習が " + (CASE_STUDIES.length - documented) + " 件です。"}
        </p>
      </header>

      <section className="cases-controls" aria-label={en ? "Filter cases" : "事例の絞り込み"}>
        <div className="cases-filters">
          {(
            [
              ["all", en ? "All" : "すべて"],
              ["documented", en ? "Documented use" : "実在の採用例"],
              ["fictional", en ? "Fictional exercise" : "架空の設計演習"],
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
          <span className="visually-hidden">{en ? "Search cases" : "事例を検索"}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={en ? "Filter by pattern or problem (e.g. rate limiting)" : "パターン・課題で絞る（例: レート制限）"}
          />
        </label>
      </section>

      <p className="cases-count" role="status" aria-live="polite">
        {en ? cases.length + " cases" : cases.length + " 件"}
      </p>

      {cases.length === 0 ? (
        <p className="empty-note">
          {en ? "No cases match. Try another search term." : "条件に合う事例がありません。検索語を変えてください。"}
        </p>
      ) : (
        <ul className="cases-list">
          {cases.map((item) => (
            <li key={item.id} className="case-card">
              <article aria-labelledby={`case-${item.id}`}>
                <div className="case-card__meta">
                  <span className="chip">{en ? CASES_EN[item.id].pattern : patternText(item.pattern, false)}</span>
                  <span className="chip chip--ghost">
                    {en ? CATEGORY_LABELS_EN[item.category] ?? item.category : CATEGORY_LABELS[item.category] ?? item.category}
                  </span>
                  <span
                    className={`chip ${item.evidence.kind === "documented" ? "chip--green" : ""}`}
                  >
                    {evidenceLabel(item.evidence, en)}
                  </span>
                </div>
                <h2 className="case-card__title" id={`case-${item.id}`}>
                  {en ? CASES_EN[item.id].title : item.title}
                </h2>
                <p className="case-card__problem">{en ? CASES_EN[item.id].problem : item.problem}</p>

                <div className="case-card__body">
                  <dl className="case-card__facts">
                    <dt>{en ? "Constraints" : "制約"}</dt>
                    <dd>
                      <ul>
                        {(en ? CASES_EN[item.id].constraints : item.constraints).map((constraint) => (
                          <li key={constraint}>{constraint}</li>
                        ))}
                      </ul>
                    </dd>
                    <dt>{en ? "Why it fits" : "採用理由"}</dt>
                    <dd>{en ? CASES_EN[item.id].why : item.why}</dd>
                    <dt>{en ? "Alternatives" : "代替案"}</dt>
                    <dd>
                      <ul>
                        {(en ? CASES_EN[item.id].alternatives : item.alternatives).map((alternative) => (
                          <li key={alternative}>{alternative}</li>
                        ))}
                      </ul>
                    </dd>
                    <dt>{en ? "Cost" : "計算量"}</dt>
                    <dd>
                      <code>{en ? CASES_COMPLEXITY_EN[item.id] ?? item.complexity : item.complexity}</code>
                    </dd>
                  </dl>

                  <div className="case-card__code">
                    <pre
                      tabIndex={0}
                      role="region"
                      aria-label={en ? "Code example for " + CASES_EN[item.id].title : item.title + " のコード例"}
                    >
                      <code>{item.code}</code>
                    </pre>
                    <p className="case-card__example">
                      {en ? "Example: " : "例: "}<code>{item.examples[0].input}</code> →{" "}
                      <strong>{item.examples[0].expected}</strong>
                    </p>
                  </div>
                </div>

                <div className="case-card__foot">
                  <div className="case-card__links">
                    <span>{en ? "Related lessons" : "関連する図版"}</span>
                    {item.lessonIds.length === 0 ? (
                      <span className="muted">{en ? "No lesson yet (candidate)" : "未収録（教材化の候補）"}</span>
                    ) : (
                      item.lessonIds.map((id) => (
                        <NewTabLink key={id} to={`/lessons/${id}`}>
                          {lessonTitle(id, en)}
                        </NewTabLink>
                      ))
                    )}
                  </div>
                  {item.evidence.kind === "documented" && item.evidence.url ? (
                    <a
                      href={item.evidence.url}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {en ? EVIDENCE_EN[item.id] ?? item.evidence.label : item.evidence.label} ↗
                    </a>
                  ) : (
                    <span className="muted">{en ? EVIDENCE_EN[item.id] ?? item.evidence.label : item.evidence.label}</span>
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
