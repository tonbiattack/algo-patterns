import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, LANG_LABEL } from '../engine/lesson';
import { usePlayer } from '../hooks/usePlayer';
import { useProgress } from '../hooks/useProgress';
import { FEATURED, LESSONS } from '../lessons';
import { twoSum } from '../lessons/array-string/two-sum';
import { LessonRow } from '../components/LessonRow';
import { Player } from '../components/Player';
import { Stage } from '../components/viz/Stage';
import { ArrowRight } from '../components/icons';

const HERO_LESSON = twoSum;
const HERO_INPUT = '2, 7, 11, 15 | 9';

function HeroDemo() {
  const trace = useMemo(() => HERO_LESSON.run(HERO_INPUT), []);
  const player = usePlayer(trace.steps.length, {
    baseInterval: 1500,
    autoPlay: true,
    resetKey: HERO_LESSON.id,
  });
  const step = trace.steps[player.index];

  return (
    <div className="demo">
      <Stage
        frame={step.frame}
        title={`${HERO_LESSON.pattern} · 実況`}
        meta={`STEP ${player.index + 1} / ${trace.steps.length}`}
      />
      <Player controls={player} label="補数探索のデモ" />
      <div className="demo__foot">
        <span>入力: {HERO_INPUT}</span>
        <Link to={`/lessons/${HERO_LESSON.id}`}>
          この図版を開く <ArrowRight size={12} style={{ verticalAlign: '-1px' }} />
        </Link>
      </div>
    </div>
  );
}

export function HomePage() {
  const { seen } = useProgress();
  const caseCount = LESSONS.reduce((total, lesson) => total + lesson.cases.length, 0);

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
          </div>
          <p className="hero__note">
            {LESSONS.length} PLATES · {CATEGORIES.length} CATEGORIES · {Object.keys(LANG_LABEL).length}{' '}
            LANGUAGES
          </p>
        </div>

        <HeroDemo />
      </section>

      <div className="ledger">
        <div className="ledger__item">
          <div className="ledger__value">{LESSONS.length}</div>
          <div className="ledger__label">動く図版</div>
        </div>
        <div className="ledger__item">
          <div className="ledger__value">{CATEGORIES.length}</div>
          <div className="ledger__label">カテゴリ</div>
        </div>
        <div className="ledger__item">
          <div className="ledger__value">{Object.keys(LANG_LABEL).length}</div>
          <div className="ledger__label">読み方の言語</div>
        </div>
        <div className="ledger__item">
          <div className="ledger__value">{caseCount}</div>
          <div className="ledger__label">境界値テスト</div>
        </div>
      </div>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">図の読み方</h2>
          <span className="eyebrow">How to read</span>
        </div>
        <div className="method">
          <div className="method__step">
            <span className="method__num">01</span>
            <h3>入力を選ぶ</h3>
            <p>
              各図版には短い入力例と、境界値を突く例を用意している。まずは小さい入力を選び、
              配列の添字やポインタの位置を確認する。
            </p>
          </div>
          <div className="method__step">
            <span className="method__num">02</span>
            <h3>一手ずつ進める</h3>
            <p>
              再生はゆっくりでいい。いま何を比較し、どの変数が更新されたのかを、下の説明と
              変数の欄で確かめながら進む。
            </p>
          </div>
          <div className="method__step">
            <span className="method__num">03</span>
            <h3>コードと照合する</h3>
            <p>
              右のコードでは、いま実行している行が強調される。図の一手とコードの一行が
              同じことを言っているか、声に出して確かめる。
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">最初の数枚</h2>
          <Link className="section__link" to="/lessons">
            すべて見る <ArrowRight size={12} style={{ verticalAlign: '-1px' }} />
          </Link>
        </div>
        <div className="lesson-list">
          {(FEATURED.length > 0 ? FEATURED : LESSONS.slice(0, 4)).map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} done={seen.includes(lesson.id)} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">図で覚える理由</h2>
          <span className="eyebrow">Why diagrams</span>
        </div>
        <div className="why">
          <p>
            「この問題は二分探索」と覚えても、制約が少し変わると手が止まる。必要なのは解法の名前ではなく、
            <strong>どの状態を保ちながら、どこを捨てるか</strong>という判断の連鎖だ。図はその連鎖を、
            一度に全部ではなく一手ずつ見せる。
          </p>
          <ul>
            <li>
              <strong>境界が体に入る。</strong> lo と hi がどこを指すか、閉区間か半開区間かを見間違えると、
              オフバイワンは必ず起きる。図はその 1 を目で数えさせる。
            </li>
            <li>
              <strong>計算量の理由が言える。</strong> 各ステップで候補がどう減るかを見れば、
              O(log n) が「半分ずつ捨てている」ことの言い換えだと分かる。
            </li>
            <li>
              <strong>反例に強くなる。</strong> 空配列・重複・負数・単一要素を、動かしながら試せる。
              適用条件を暗記するのではなく、破れる瞬間を見る。
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
