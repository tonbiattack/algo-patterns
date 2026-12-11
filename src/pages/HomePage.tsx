import { useMemo } from "react";
import { Link } from "react-router-dom";
import { STATS } from "../data/stats";
import { usePlayer } from "../hooks/usePlayer";
import { useProgress } from "../hooks/useProgress";
import { FEATURED, LESSONS } from "../lessons";
import { twoSum } from "../lessons/array-string/two-sum";
import { LessonRow } from "../components/LessonRow";
import { Player } from "../components/Player";
import { Stage } from "../components/viz/Stage";
import { ArrowRight } from "../components/icons";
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

  return (
    <figure className="plate">
      <Stage
        frame={step.frame}
        title={`${HERO_LESSON.pattern} · 実況`}
        meta={`STEP ${player.index + 1} / ${trace.steps.length}`}
      />
      <Player controls={player} label="補数探索のデモ" />
      <figcaption className="plate__caption">
        <span className="plate__id">PLATE 001</span>
        <span>二数の和 — 補数探索。入力は {HERO_INPUT}。</span>
        <Link className="plate__link" to={`/lessons/${HERO_LESSON.id}`}>
          この図版を開く{" "}
          <ArrowRight size={12} style={{ verticalAlign: "-1px" }} />
        </Link>
      </figcaption>
    </figure>
  );
}

export function HomePage() {
  const { seen } = useProgress();

  return (
    <div className="shell">
      <section className="hero">
        <div>
          <h1 className="hero__title">
            解き方を、
            <br />
            <em>目で追える</em>図鑑に。
          </h1>
          <p className="hero__lead">
            アルゴリズムは、頭の中だけで追うと迷子になる。入力・比較・更新の一手ずつを図にし、
            コードの行と同期して再生する。暗記ではなく「なぜその一手か」を、自分の言葉で説明できる状態へ。
          </p>
          <div className="hero__actions">
            <Link className="btn" to="/lessons">
              図鑑をひらく <ArrowRight size={15} />
            </Link>
            <Link className="btn btn--ghost" to="/roadmap">
              学習の順路
            </Link>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => window.dispatchEvent(new CustomEvent('algo-tour:start'))}
            >
              3 分ツアー
            </button>          </div>
        </div>

        <HeroPlate />
      </section>

      <div className="colophon">
        <span>
          全 <b>{STATS.lessonCount}</b> 図版
        </span>
        <span>{STATS.categoryCount} カテゴリ</span>
        <span>{STATS.languageCount} 言語</span>
        <span>
          境界値ケース <b>{STATS.caseCount}</b> 件
        </span>
        <span>
          3 言語の実行照合 <b>{STATS.execVerifiedCount}</b> 図版
        </span>
      </div>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">この図鑑の読み方</h2>
        </div>
        <ol className="steps">
          <li className="step">
            <span className="step__num">（一）</span>
            <div>
              <h3>入力を選ぶ</h3>
              <p>
                各図版には短い入力例と、境界値を突く例を用意している。まずは小さい入力を選び、
                配列の添字やポインタの位置を確認する。
              </p>
            </div>
          </li>
          <li className="step">
            <span className="step__num">（二）</span>
            <div>
              <h3>一手ずつ進める</h3>
              <p>
                再生はゆっくりでいい。いま何を比較し、どの変数が更新されたのかを、下の説明と
                変数の欄で確かめながら進む。
              </p>
            </div>
          </li>
          <li className="step">
            <span className="step__num">（三）</span>
            <div>
              <h3>コードと照合する</h3>
              <p>
                右のコードでは、いま実行している行が強調される。図の一手とコードの一行が
                同じことを言っているか、声に出して確かめる。
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">解く前に使う道具</h2>
        </div>
        <div className="tool-grid">
          <Link className="tool-card" to="/diagnose">
            <h3>解法を絞り込む</h3>
            <p>
              データの形・大きさ・条件から、候補と反例を出す。判定は目安で、唯一の正解は出さない。
            </p>
          </Link>
          <Link className="tool-card" to="/complexity">
            <h3>計算量を見比べる</h3>
            <p>
              O(log n) から O(2ⁿ)
              までを重ね、教材のコードで数えた操作回数と並べる。
            </p>
          </Link>
          <Link className="tool-card" to="/map">
            <h3>教材のつながり</h3>
            <p>
              前提・応用・代替・類似の関係をたどる。次に読む 1 枚を決めやすい。
            </p>
          </Link>
          <Link className="tool-card" to="/cases">
            <h3>実務での使いどころ</h3>
            <p>
              パターンが現場でどう使われるかを、制約・代替案・動くコードとあわせて並べる。
            </p>
          </Link>
          <Link className="tool-card" to="/review">
            <h3>今日の復習</h3>
            <p>
              間違えた問題と、しばらく解いていない問題を、連続正解の回数から出し直す。
            </p>
          </Link>
          <Link className="tool-card" to="/daily">
            <h3>今日の1問</h3>
            <p>
              日付から決まる 3 問。解いた日が続くと連続日数が伸び、未達成でも記録は減らない。
            </p>
          </Link>
          <Link className="tool-card" to="/compare/speed">
            <h3>回数と時間を測る</h3>
            <p>
              6 組の解を同じ入力で走らせ、操作回数と実測時間を分けて見る。時間は端末差の目安。
            </p>
          </Link>
          <Link className="tool-card" to="/edge-cases">
            <h3>境界値と壊れた入力</h3>
            <p>
              空・1 件・答えなし・重複・上限・前提の崩れ。通る例では見えない落とし穴を集める。
            </p>
          </Link>
          <Link className="tool-card" to="/plan">
            <h3>学習の目安と目標</h3>
            <p>
              1 日にどれくらい読むかを決め、実際に表示していた時間だけを記録する。放置した時間は数えない。
            </p>
          </Link>
          <Link className="tool-card" to="/course">
            <h3>目的から選ぶコース</h3>
            <p>
              初心者・実務・競プロの 3 コース。章ごとに目標と確認クイズがあり、次の 1 枚が分かる。
            </p>
          </Link>
          <Link className="tool-card" to="/verification">
            <h3>何を確かめたか</h3>
            <p>
              図とコードと期待値の照合方法を、図版ごとの状態つきで公開している。
            </p>
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">最初の数枚</h2>
          <Link className="section__link" to="/lessons">
            すべて見る{" "}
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
          <h2 className="section__title">同じ運営者の学習サイト</h2>
          <p className="section__note">どれもログイン不要・広告なしで読めます。</p>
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
                <span className="related-card__external" aria-label="外部リンク">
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
          <h2 className="section__title">図で覚える理由</h2>
        </div>
        <div className="why">
          <p>
            「この問題は二分探索」と覚えても、制約が少し変わると手が止まる。必要なのは解法の名前ではなく、
            <strong>どの状態を保ちながら、どこを捨てるか</strong>
            という判断の連鎖だ。図はその連鎖を、
            一度に全部ではなく一手ずつ見せる。
          </p>
          <ul>
            <li>
              <strong>境界が体に入る。</strong> lo と hi
              がどこを指すか、閉区間か半開区間かを見間違えると、
              オフバイワンは必ず起きる。図はその 1 を目で数えさせる。
            </li>
            <li>
              <strong>計算量の理由が言える。</strong>{" "}
              各ステップで候補がどう減るかを見れば、 O(log n)
              が「半分ずつ捨てている」ことの言い換えだと分かる。
            </li>
            <li>
              <strong>反例に強くなる。</strong>{" "}
              空配列・重複・負数・単一要素を、動かしながら試せる。
              適用条件を暗記するのではなく、破れる瞬間を見る。
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}




