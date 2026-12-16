import { useMemo } from "react";
import { patternText } from '../i18n/patterns';
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/useLocale";
import { STATS } from "../data/stats";
import { usePlayer } from "../hooks/usePlayer";
import { useProgress } from "../hooks/useProgress";
import { FEATURED, LESSONS } from "../lessons";
import { twoSum } from "../lessons/array-string/two-sum";
import { LessonRow } from "../components/LessonRow";
import { Player } from "../components/Player";
import { Stage } from "../components/viz/Stage";
import { ArrowRight } from "../components/icons";
import { NEXT_STEPS } from "../data/next-steps";
import { RELATED_SERVICES } from "../data/related-services";

const HERO_LESSON = twoSum;
const HERO_INPUT = "2, 7, 11, 15 | 9";

function HeroPlate() {
  const trace = useMemo(() => HERO_LESSON.run(HERO_INPUT), []);
  const player = usePlayer(trace.steps.length, {
    baseInterval: 1500,
    autoPlay: true,
    resetKey: HERO_LESSON.id,
  });
  const step = trace.steps[player.index];
  const { locale } = useLocale();
  const en = locale === 'en';

  return (
    <figure className="plate">
      <Stage
        frame={step.frame}
        title={`${patternText(HERO_LESSON.pattern, Boolean(en))} · ${en ? 'live' : '実況'}`}
        meta={`STEP ${player.index + 1} / ${trace.steps.length}`}
      />
      <Player controls={player} label={en ? 'Complement search demo' : '補数探索のデモ'} />
      <figcaption className="plate__caption">
        <span className="plate__id">PLATE 001</span>
        {en ? <span>Two-sum — complement search. Input: {HERO_INPUT}.</span> : <span>二数の和 — 補数探索。入力は {HERO_INPUT}。</span>}
        <Link className="plate__link" to={`/lessons/${HERO_LESSON.id}`}>
          {en ? 'Open this lesson' : 'この図版を開く'}{" "}
          <ArrowRight size={12} style={{ verticalAlign: "-1px" }} />
        </Link>
      </figcaption>
    </figure>
  );
}

export function HomePage() {
  const { locale, t } = useLocale();
  const en = locale === 'en';
  const tt = (ja: string, enText: string) => (en ? enText : ja);
  const { seen } = useProgress();

  return (
    <div className="shell">
      {locale === "en" ? (
        <p className="i18n-notice" role="note">
          {t("home.notice")}
        </p>
      ) : null}
      <section className="hero">
        <div>
          <h1 className="hero__title">
            {locale === "ja" ? (
              <>
                解き方を、
                <br />
                <em>目で追える</em>図鑑に。
              </>
            ) : (
              <>
                See the
                <br />
                <em>solution</em> unfold.
              </>
            )}
          </h1>
          <p className="hero__lead">{t("home.lede")}</p>
          <div className="hero__actions">
            <Link className="btn" to="/lessons">
              {t("home.start")} <ArrowRight size={15} />
            </Link>
            <Link className="btn btn--ghost" to="/roadmap">
              {t("home.roadmap")}
            </Link>
            <Link className="btn btn--ghost" to="/slideshow?scope=all">
              {t("slideshow.start")}
            </Link>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => window.dispatchEvent(new CustomEvent('algo-tour:start'))}
            >
              {t("home.tour")}
            </button>          </div>
        </div>

        <HeroPlate />
      </section>

      <div className="colophon">
        <span>
          {en ? `${STATS.lessonCount} illustrated plates` : `全 ${STATS.lessonCount} 図版`}
        </span>
        <span>{en ? `${STATS.categoryCount} categories` : `${STATS.categoryCount} カテゴリ`}</span>
        <span>{en ? `${STATS.languageCount} languages` : `${STATS.languageCount} 言語`}</span>
        <span>
          {en ? `${STATS.caseCount} boundary cases` : `境界値ケース ${STATS.caseCount} 件`}
        </span>
        <span>
          {en
            ? `${STATS.execVerifiedCount} plates checked across 3 languages`
            : `3 言語の実行照合 ${STATS.execVerifiedCount} 図版`}
        </span>
      </div>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{tt('この図鑑の読み方', 'How to use the atlas')}</h2>
        </div>
        <ol className="steps">
          <li className="step">
            <span className="step__num">{en ? '(1)' : '（一）'}</span>
            <div>
              <h3>{tt('入力を選ぶ', 'Pick an input')}</h3>
              <p>
                {tt(
                  '各図版には短い入力例と、境界値を突く例を用意している。まずは小さい入力を選び、配列の添字やポインタの位置を確認する。',
                  'Every plate has a small input and one that pushes a boundary. Start small and watch the indices and pointers.'
                )}
              </p>
            </div>
          </li>
          <li className="step">
            <span className="step__num">{en ? '(2)' : '（二）'}</span>
            <div>
              <h3>{tt('一手ずつ進める', 'Advance one step at a time')}</h3>
              <p>
                {tt(
                  '再生はゆっくりでいい。いま何を比較し、どの変数が更新されたのかを、下の説明と変数の欄で確かめながら進む。',
                  'Slow playback is fine. Check what is compared and which variable changed in the note and the variables panel.'
                )}
              </p>
            </div>
          </li>
          <li className="step">
            <span className="step__num">{en ? '(3)' : '（三）'}</span>
            <div>
              <h3>{tt('コードと照合する', 'Check it against the code')}</h3>
              <p>
                {tt(
                  '右のコードでは、いま実行している行が強調される。図の一手とコードの一行が同じことを言っているか、声に出して確かめる。',
                  'The running line is highlighted. Ask yourself whether the figure and that line say the same thing.'
                )}
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{tt('解く前に使う道具', 'Tools to use before you solve')}</h2>
        </div>
        <div className="tool-grid">
          <Link className="tool-card" to="/diagnose">
            <h3>{tt('解法を絞り込む', 'Narrow the approach')}</h3>
            <p>
              {tt('データの形・大きさ・条件から、候補と反例を出す。判定は目安で、唯一の正解は出さない。', 'Narrow candidates and counterexamples from the shape, size, and constraints. The verdict is a guide, not the one right answer.')}
            </p>
          </Link>
          <Link className="tool-card" to="/complexity">
            <h3>{tt('計算量を見比べる', 'Compare complexity')}</h3>
            <p>
              {tt('O(log n) から O(2ⁿ)', 'O(log n) to O(2ⁿ)')}
              {tt('までを重ね、教材のコードで数えた操作回数と並べる。', 'stacked and set beside the operation counts measured in each lesson’s code.')}
            </p>
          </Link>
          <Link className="tool-card" to="/map">
            <h3>{tt('教材のつながり', 'How plates connect')}</h3>
            <p>
              {tt('前提・応用・代替・類似の関係をたどる。次に読む 1 枚を決めやすい。', 'Follow prerequisite, application, alternative, and similar links to pick the next lesson.')}
            </p>
          </Link>
          <Link className="tool-card" to="/cases">
            <h3>{tt('実務での使いどころ', 'Where it is used')}</h3>
            <p>
              {tt('パターンが現場でどう使われるかを、制約・代替案・動くコードとあわせて並べる。', 'See how each pattern is used in practice, with constraints, alternatives, and working code.')}
            </p>
          </Link>
          <Link className="tool-card" to="/review">
            <h3>{tt('今日の復習', 'Review today')}</h3>
            <p>
              {tt('間違えた問題と、しばらく解いていない問題を、連続正解の回数から出し直す。', 'Missed questions and stale ones come back, scheduled from your answer streaks.')}
            </p>
          </Link>
          <Link className="tool-card" to="/daily">
            <h3>{tt('今日の1問', 'Question of the day')}</h3>
            <p>
              {tt('日付から決まる 3 問。解いた日が続くと連続日数が伸び、未達成でも記録は減らない。', 'Three questions chosen by date. Consecutive days build a streak; missing a day never removes progress.')}
            </p>
          </Link>
          <Link className="tool-card" to="/compare/speed">
            <h3>{tt('回数と時間を測る', 'Count steps and time')}</h3>
            <p>
              {tt('6 組の解を同じ入力で走らせ、操作回数と実測時間を分けて見る。時間は端末差の目安。', 'Run six pairs on the same input and read operation counts apart from measured time. Time varies by device.')}
            </p>
          </Link>
          <Link className="tool-card" to="/edge-cases">
            <h3>{tt('境界値と壊れた入力', 'Boundaries and broken input')}</h3>
            <p>
              {tt('空・1 件・答えなし・重複・上限・前提の崩れ。通る例では見えない落とし穴を集める。', 'Empty, single, no answer, duplicates, limits, broken assumptions — the traps passing examples hide.')}
            </p>
          </Link>
          <Link className="tool-card" to="/plan">
            <h3>{tt('学習の目安と目標', 'Study time and goals')}</h3>
            <p>
              {tt('1 日にどれくらい読むかを決め、実際に表示していた時間だけを記録する。放置した時間は数えない。', 'Set a daily target and record only the time the page is actually visible. Idle time is not counted.')}
            </p>
          </Link>
          <Link className="tool-card" to="/course">
            <h3>{tt('目的から選ぶコース', 'Courses by goal')}</h3>
            <p>
              {tt('初心者・実務・競プロの 3 コース。章ごとに目標と確認クイズがあり、次の 1 枚が分かる。', 'Three courses: beginner, practical, and competitive. Each chapter has a goal, a checkpoint, and a clear next lesson.')}
            </p>
          </Link>
          <Link className="tool-card" to="/quiz/game">
            <h3>{tt('秒読みクイズゲーム', 'Timed quiz game')}</h3>
            <p>
              {tt('3 つのライフと制限時間で解き続ける。コンボと速度でスコアを伸ばし、自己ベストを更新する。', 'Keep answering with three lives and a shrinking clock. Build combos and speed for a higher score.')}
            </p>
          </Link>
          <Link className="tool-card" to="/verification">
            <h3>{tt('何を確かめたか', 'What has been verified')}</h3>
            <p>
              {tt('図とコードと期待値の照合方法を、図版ごとの状態つきで公開している。', 'How diagrams, code, and expected values are checked, published with each lesson’s status.')}
            </p>
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{tt('最初の数枚', 'First few plates')}</h2>
          <Link className="section__link" to="/lessons">
            {tt('すべて見る', 'See all')}{" "}
            <ArrowRight size={12} style={{ verticalAlign: "-1px" }} />
          </Link>
        </div>
        <div className="lesson-list">
          {(FEATURED.length > 0 ? FEATURED : LESSONS.slice(0, 4)).map(
            (lesson) => (
              <LessonRow
                key={lesson.id}
                lesson={lesson}
                done={seen.includes(lesson.id)}
              />
            ),
          )}
        </div>
      </section>

      <section className="section related-section">
        <div className="section__head">
          <h2 className="section__title">{tt('同じ運営者の学習サイト', 'Learning sites by the same author')}</h2>
          <p className="section__note">{tt('どれもログイン不要・広告なしで読めます。', 'All free to read, with no login and no ads.')}</p>
        </div>
        <div className="related">
          {RELATED_SERVICES.map((service) => (
            <a
              className="related-card"
              key={service.id}
              href={service.url}
              target="_blank"
              rel="noreferrer"
            >
              <span className="related-card__name">
                {service.name}
                <span className="related-card__external" aria-label={tt('外部リンク', 'External link')}>
                  ↗
                </span>
              </span>
              <span className="related-card__summary">{service.summary}</span>
              <span className="related-card__link">{service.link}</span>
            </a>
          ))}
        </div>
      </section>
      <section className="section why-section">
        <div className="section__head">
          <h2 className="section__title">{tt('図で覚える理由', 'Why pictures stick')}</h2>
        </div>
        <div className="why">
          <p>
            {tt('「この問題は二分探索」と覚えても、制約が少し変わると手が止まる。必要なのは解法の名前ではなく、', 'Memorizing “this is binary search” stalls as soon as the constraints shift. What you need is not the name of the method but')}
            <strong>{tt('どの状態を保ちながら、どこを捨てるか', 'which state to keep and where to discard')}</strong>
            {tt('という判断の連鎖だ。図はその連鎖を、', '— a chain of decisions. The diagrams show that chain,')}
            {tt('一度に全部ではなく一手ずつ見せる。', 'one step at a time rather than all at once.')}
          </p>
          <ul>
            <li>
              <strong>{tt('境界が体に入る。', 'Boundaries stick.')}</strong>{tt(' lo と hi', ' lo and hi')}
              {tt('がどこを指すか、閉区間か半開区間かを見間違えると、', ' — misread where they point or whether the interval is closed,')}
              {tt('オフバイワンは必ず起きる。図はその 1 を目で数えさせる。', 'and an off-by-one is certain. The diagrams make you count that 1 with your eyes.')}
            </li>
            <li>
              <strong>{tt('計算量の理由が言える。', 'You can justify the complexity.')}</strong>{" "}
              {tt('各ステップで候補がどう減るかを見れば、 O(log n)', 'Watch how the candidates shrink each step: O(log n)')}
              {tt('が「半分ずつ捨てている」ことの言い換えだと分かる。', 'is another way of saying “throw away half each time”.')}
            </li>
            <li>
              <strong>{tt('反例に強くなる。', 'Counterexamples stop surprising you.')}</strong>{" "}
              {tt('空配列・重複・負数・単一要素を、動かしながら試せる。', 'Try empty arrays, duplicates, negative numbers, and single elements while the animation runs.')}
              {tt('適用条件を暗記するのではなく、破れる瞬間を見る。', 'Instead of memorizing the conditions, watch the moment they break.')}
            </li>
          </ul>
        </div>
      </section>
      <section className="section next-section" aria-labelledby="next-steps-title">
        <div className="section__head">
          <h2 className="section__title" id="next-steps-title">
            {tt('次に試す', 'Try next')}
          </h2>
          <p className="section__note">
            {tt('この図鑑と相性のよい教材を 2 つだけ。', 'Two lessons that pair well with this atlas.')}
          </p>
        </div>
        <div className="related next-steps">
          {NEXT_STEPS.map((step) => (
            <a
              className="related-card"
              key={step.id}
              href={step.url}
              target="_blank"
              rel="noreferrer"
            >
              <span className="related-card__name">
                {step.name}
                <span className="related-card__external" aria-label={tt('外部リンク', 'External link')}>
                  ↗
                </span>
              </span>
              <span className="related-card__summary">{step.summary[locale]}</span>
            </a>
          ))}
        </div>
      </section>

    </div>
  );
}






