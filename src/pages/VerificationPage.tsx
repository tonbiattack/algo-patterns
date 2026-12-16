import { Link } from "react-router-dom";
import { NewTabLink } from "../components/NewTabLink"
import { CATEGORIES } from "../engine/lesson";
import type { Lesson } from "../engine/lesson";
import { LESSONS } from "../lessons";
import { EXEC_EXCLUDED_REASONS, EXEC_VERIFIED } from "../data/verification";
import { STATS } from "../data/stats";
import { useLocale } from "../i18n/useLocale";
import { LESSON_EN } from "../i18n/lessons.en";
import { CATEGORY_LABEL_EN } from "../i18n/categories";

const verifiedLessons = LESSONS.filter((lesson) =>
  EXEC_VERIFIED.has(lesson.id),
);
const excludedLessons = LESSONS.filter(
  (lesson) => !EXEC_VERIFIED.has(lesson.id),
);

const excludedGroups = (() => {
  const groups = new Map<string, Lesson[]>();
  for (const lesson of excludedLessons) {
    const reason = EXEC_EXCLUDED_REASONS[lesson.id] ?? "アダプタ未整備。";
    const list = groups.get(reason) ?? [];
    list.push(lesson);
    groups.set(reason, list);
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
})();

const verifiedByCategory = CATEGORIES.map((category) => ({
  category,
  lessons: verifiedLessons.filter((lesson) => lesson.category === category.id),
})).filter((group) => group.lessons.length > 0);

export function VerificationPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div className="shell">
      <header className="page-head">
        <h1>{en ? "About verification" : "検証について"}</h1>
        <p className="page-head__lead">
          {en ? (
            <>
              The figures in the guide are drawn from running each lesson's reference implementation, not from
              illustrations that merely look plausible. How far each lesson is checked mechanically differs,
              though. This page shows the whole breakdown.
            </>
          ) : (
            <>
          図鑑の図は、それらしい絵ではなく、各図版の参照実装を実行した結果から描いています。
          ただし、どこまで機械で確かめているかは図版によって違います。その内訳をここに全部出します。
        </>
          )}
        </p>
        <p className="page-head__meta">
          {en ? (
            <>
              <b>{STATS.lessonCount}</b> lessons · <b>{STATS.caseCount}</b> boundary cases ·{" "}
              <b>{STATS.execVerifiedCount}</b> execution-verified
            </>
          ) : (
            <>
              全 <b>{STATS.lessonCount}</b> 図版 · 境界値ケース <b>{STATS.caseCount}</b> 件 · 実行照合している{" "}
              <b>{STATS.execVerifiedCount}</b> 図版
            </>
          )}
        </p>
      </header>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{en ? "The four gates" : "4 つのゲート"}</h2>
        </div>
        <div
          className="verify-table"
          role="region"
          tabIndex={0}
          aria-label={en ? "The four gates" : "4 つのゲートの内訳"}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">{en ? "Gate" : "ゲート"}</th>
                <th scope="col">{en ? "What is checked" : "確かめていること"}</th>
                <th scope="col">{en ? "Scope" : "範囲"}</th>
                <th scope="col">{en ? "Runs in" : "実行場所"}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{en ? "G1 Cases" : "G1 ケース照合"}</th>
                <td>
                  {en
                    ? "Runs the default input, the presets and the boundary cases through run() and checks the output. It also checks that the same input produces the same step list, that Step.line stays inside the code, that layers never rewrite past frames, and that markers point at real lines."
                    : "既定入力・プリセット・境界値ケースを run() に通し、出力が期待値と一致すること。あわせて、同じ入力から同じステップ列が返ること、Step.line がコード行数に収まること、レイヤーが過去のフレームを書き換えないこと、マーカーが実在する行を指すことを検査する。"}
                </td>
                <td>
                  {en ? <>{STATS.lessonCount} lessons / {STATS.caseCount} cases</> : <>全 {STATS.lessonCount} 図版 / {STATS.caseCount} ケース</>}
                </td>
                <td>
                  <code>npm run test</code>{en ? " (CI)" : "（CI）"}
                </td>
              </tr>
              <tr>
                <th scope="row">{en ? "G2 Per-language execution" : "G2 言語ごとの実行照合"}</th>
                <td>
                  {en
                    ? "Executes the TS / Python / Go code shown in the lesson as-is and checks that the return value matches the trace. Only lessons with a per-language adapter are covered."
                    : "教材に載せている TS / Python / Go のコードをそのまま実行し、戻り値がトレースの出力と一致すること。言語ごとの差を吸収するアダプタがある図版だけが対象。"}
                </td>
                <td>
                  {en ? (
                    <>
                      {STATS.execVerifiedCount} lessons / {STATS.execRunCount} combinations
                    </>
                  ) : (
                    <>
                      {STATS.execVerifiedCount} 図版 / {STATS.execRunCount} 組み合わせ
                    </>
                  )}
                </td>
                <td>
                  <code>npm run test:exec</code>{en ? " (CI)" : "（CI）"}
                </td>
              </tr>
              <tr>
                <th scope="row">{en ? "G3 Browser" : "G3 ブラウザ"}</th>
                <td>
                  {en
                    ? "Drives the production build with Playwright to check navigation, keyboard use, playback and quizzes. axe reports no serious or critical violations. Home and a single step render within budget."
                    : "Playwright で本番ビルドを操作し、ページ遷移・キーボード操作・再生・クイズが動くこと。axe で serious / critical の違反が 0 件であること。ホームと 1 ステップの描画が予算内であること。"}
                </td>
                <td>{en ? "5 key pages" : "主要 5 ページ"}</td>
                <td>
                  <code>npm run test:e2e</code>{en ? " (CI)" : "（CI）"}
                </td>
              </tr>
              <tr>
                <th scope="row">{en ? "G4 Number sync" : "G4 数字の同期"}</th>
                <td>
                  {en
                    ? "Generates the lesson count, case count and execution coverage in the README and on this page from the real data. Stale hand-written numbers fail CI."
                    : "README とこのページの図版数・ケース数・実行照合の範囲を、実データから生成して照合する。手書きの数字が陳腐化したら CI が落ちる。"}
                </td>
                <td>{en ? "README / site" : "README / サイト"}</td>
                <td>
                  <code>npm run stats:check</code>{en ? " (CI)" : "（CI）"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{en ? "Where the steps come from" : "ステップはどこから来るか"}</h2>
        </div>
        {en ? (
        <div className="lesson-prose">
          <p>
            Every lesson ships the reference implementation of its solution as <code>run(input)</code>. Each run
            records which line executed and how the variables changed, and the site plays that sequence back.
            The steps are not a hand-written script.
          </p>
          <p>
            The code shown beside the figure is a separate file from the reference implementation. G2 checks that
            both return the same result, but only for the {STATS.execVerifiedCount} lessons with an adapter. The
            other {STATS.execExcludedCount} are verified up to “the reference implementation matches its expected
            values”.
          </p>
          <p>
            The limits: expected values come from the reference implementation, so a bug shared by the
            implementation and the displayed code slips past G1 (G2 catches it). Cases focus on boundaries and do
            not cover the whole input space. What the figures guarantee is exactly what these four gates actually
            exercised.
          </p>
        </div>
      ) : (
        <div className="lesson-prose">
          <p>
            各図版は、その解法の参照実装を <code>run(input)</code>{" "}
            として持っています。実行のたびに
            「いま何行目を実行し、どの変数がどう変わったか」を記録し、その列をそのまま再生しています。
            ステップを手で並べた台本ではありません。
          </p>
          <p>
            いっぽう、図の横に載せているコードは参照実装とは別のファイルです。この
            2 つが同じ結果を返すかは、 G2
            の実行照合で確かめています。ただしアダプタを用意できた{" "}
            {STATS.execVerifiedCount} 図版に限られ、 残り{" "}
            {STATS.execExcludedCount}{" "}
            図版は「参照実装の出力と期待値が一致する」ところまでの検証です。
          </p>
          <p>
            限界も書いておきます。期待値は参照実装の出力から作っているため、参照実装と表示コードが同じ誤りを
            共有していると、G1 では捕まりません（G2
            が捕まえます）。ケースは境界値を中心に選んでおり、
            入力空間全体を網羅するものではありません。図が正しいと保証できる範囲は、この
            4 つのゲートが 実際に通した範囲だけです。
          </p>
        </div>
      )}
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{en ? "Status by lesson" : "図版ごとの状態"}</h2>
          <Link className="section__link" to="/lessons">
            {en ? "Browse lessons" : "図鑑で探す"}
          </Link>
        </div>
        <div
          className="verify-table"
          role="region"
          tabIndex={0}
          aria-label={en ? "Verification status by lesson" : "図版ごとの検証状態"}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">{en ? "Status" : "状態"}</th>
                <th scope="col">{en ? "Meaning" : "意味"}</th>
                <th scope="col">{en ? "Lessons" : "図版"}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  <span className="verify-mark" data-verified="true">
                    {en ? "Execution-verified" : "実行照合済み"}
                  </span>
                </th>
                <td>
                  {en ? "G1 + G2. Beyond the boundary cases, the code in each language is executed and must match the trace." : "G1 + G2。境界値ケースの照合に加え、言語ごとのコード実行がトレースと一致。"}
                </td>
                <td>{STATS.execVerifiedCount}</td>
              </tr>
              <tr>
                <th scope="row">
                  <span className="verify-mark" data-verified="false">
                    {en ? "Boundary cases only" : "境界値のみ"}
                  </span>
                </th>
                <td>{en ? "G1 only. Boundary cases match, but cross-language execution is not verified." : "G1 のみ。境界値ケースは照合済みだが、実行一致は未確認。"}</td>
                <td>{STATS.execExcludedCount}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <details className="verify-details" open>
          <summary>{en ? verifiedLessons.length + " execution-verified lessons" : "実行照合済みの " + verifiedLessons.length + " 図版"}</summary>
          {verifiedByCategory.map(({ category, lessons }) => (
            <div className="verify-group" key={category.id}>
              <h3>{en ? CATEGORY_LABEL_EN[category.id] : category.label}</h3>
              <ul>
                {lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <NewTabLink to={`/lessons/${lesson.id}`}>
                      {String(lesson.plate).padStart(3, "0")} {en ? (LESSON_EN[lesson.id]?.title ?? lesson.title) : lesson.title}
                    </NewTabLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </details>

        {excludedLessons.length > 0 && (
          <details className="verify-details">
            <summary>
              実行照合の対象外になっている {excludedLessons.length} 図版と理由
            </summary>
            {excludedGroups.map(([reason, lessons]) => (
              <div className="verify-group" key={reason}>
                <h3>{reason}</h3>
                <ul>
                  {lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link to={`/lessons/${lesson.id}`}>
                        {String(lesson.plate).padStart(3, "0")} {en ? (LESSON_EN[lesson.id]?.title ?? lesson.title) : lesson.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </details>
        )}
      </section>
    </div>
  );
}
