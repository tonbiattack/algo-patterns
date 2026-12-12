/**
 * 問題の条件から解法候補を絞り込むルール。
 *
 * ここでの判定は「目安」であり、唯一の正解を出すものではない。
 * 各候補には、なぜ挙がったか（満たした条件）と、なぜ外れたか（反例）を持たせる。
 * 条件を答えていない項目は「未確認」として扱い、断定しない。
 */

import { NOTE_EN, OPTION_EN } from '../i18n/diagnose-en';

export type ConditionKey =
  | 'structure'
  | 'size'
  | 'sorted'
  | 'contiguous'
  | 'negative'
  | 'weighted'
  | 'goal';

export interface ConditionOption {
  value: string;
  label: string;
}

export interface ConditionQuestion {
  key: ConditionKey;
  label: string;
  hint: string;
  options: ConditionOption[];
}

export const QUESTIONS: ConditionQuestion[] = [
  {
    key: 'structure',
    label: '扱うデータの形',
    hint: '入力が何として与えられるか',
    options: [
      { value: 'array', label: '配列・文字列' },
      { value: 'grid', label: '2 次元の表・グリッド' },
      { value: 'graph', label: 'グラフ（頂点と辺）' },
      { value: 'tree', label: '木' },
      { value: 'intervals', label: '区間の集合' },
      { value: 'linked-list', label: '連結リスト' },
      { value: 'number', label: '整数そのもの' },
    ],
  },
  {
    key: 'size',
    label: '入力の大きさ',
    hint: 'おおよそでよい。境界は環境によって変わる',
    options: [
      { value: 'tiny', label: '小さい（20 以下）' },
      { value: 'medium', label: '中くらい（数百〜数千）' },
      { value: 'large', label: '大きい（10 万以上）' },
    ],
  },
  {
    key: 'sorted',
    label: '整列済みか',
    hint: '二分探索・2 ポインタの可否を左右する',
    options: [
      { value: 'yes', label: '整列済み' },
      { value: 'no', label: '整列されていない' },
    ],
  },
  {
    key: 'contiguous',
    label: '連続した区間を扱うか',
    hint: '部分配列・部分文字列を切り出す問題か',
    options: [
      { value: 'yes', label: '連続区間' },
      { value: 'no', label: '連続でなくてよい' },
    ],
  },
  {
    key: 'negative',
    label: '負の数を含むか',
    hint: '区間和の窓を広げたり縮めたりできるかの分かれ目',
    options: [
      { value: 'yes', label: '含む' },
      { value: 'no', label: '含まない（0 以上）' },
    ],
  },
  {
    key: 'weighted',
    label: '辺や移動に重みがあるか',
    hint: 'BFS か Dijkstra かの分かれ目',
    options: [
      { value: 'yes', label: '重みがある' },
      { value: 'no', label: '重みはない（すべて同じ）' },
    ],
  },
  {
    key: 'goal',
    label: '求めるもの',
    hint: '存在・個数・最適化・列挙・経路',
    options: [
      { value: 'exist', label: '存在するか・見つける' },
      { value: 'count', label: '個数を数える' },
      { value: 'optimize', label: '最大・最小にしたい' },
      { value: 'enumerate', label: 'すべて列挙する' },
      { value: 'path', label: '経路・つながり' },
    ],
  },
];

export const UNKNOWN = 'unknown';

export interface DiagnoseRule {
  id: string;
  technique: string;
  /** 関連教材の id */
  lessonId: string;
  /** この手法が使える条件（表示用） */
  when: string;
  complexity: string;
  /** 満たすべき条件。未回答の項目は判定に使わない。 */
  requires: Partial<Record<ConditionKey, string[]>>;
  /** これに当てはまると候補から外す */
  excludes?: Partial<Record<ConditionKey, string[]>>;
  /** 外れたときの反例・注意 */
  counterexample?: string;
  /** なぜ効くのか */
  reason: string;
}

export const RULES: DiagnoseRule[] = [
  {
    id: 'hash-map',
    technique: 'ハッシュマップで補数・出現を覚える',
    lessonId: 'two-sum',
    when: '配列の要素を 1 回走査し、過去に見た値との関係を問う',
    complexity: 'O(n) 時間 / O(n) 空間',
    requires: { structure: ['array'], goal: ['exist', 'count'] },
    reason: '「相手が過去に現れたか」を O(1) で引けるので、全組の比較を 1 回の走査に畳める。',
  },
  {
    id: 'two-pointers',
    technique: '2 ポインタで両端から詰める',
    lessonId: 'two-sum-sorted',
    when: '整列済みの配列で、和や差の条件を満たす組を探す',
    complexity: 'O(n) 時間 / O(1) 空間',
    requires: { structure: ['array'], sorted: ['yes'], goal: ['exist', 'optimize'] },
    excludes: { contiguous: ['yes'] },
    counterexample: '整列されていないと、片方を動かしたときに相手の位置が単調に動く保証がない。',
    reason: '和が大きければ右を下げ、小さければ左を上げる。候補を 1 つずつ確実に捨てられる。',
  },
  {
    id: 'sliding-window',
    technique: 'スライディングウィンドウ',
    lessonId: 'sliding-window-max',
    when: '連続区間の和・長さ・最大値を、窓を広げ縮めながら求める',
    complexity: 'O(n) 時間 / O(1)〜O(k) 空間',
    requires: { structure: ['array'], contiguous: ['yes'], negative: ['no'], goal: ['optimize', 'count'] },
    excludes: { negative: ['yes'] },
    counterexample: '負の数を含むと、窓を広げたのに和が減ることがあり「広げる／縮める」の判断が崩れる。',
    reason: '条件を満たす区間の端が単調に進むので、各要素は高々 2 回しか触られない。',
  },
  {
    id: 'prefix-sum',
    technique: '累積和（必要ならハッシュと併用）',
    lessonId: 'range-sum-query',
    when: '連続区間の和を何度も問う。負の数があってもよい',
    complexity: '前計算 O(n) / 問い合わせ O(1)（ハッシュ併用なら O(n)）',
    requires: { structure: ['array'], contiguous: ['yes'], goal: ['count', 'exist', 'optimize'] },
    counterexample: '要素の更新が混ざると、累積和は毎回作り直しになる（Fenwick 木の出番）。',
    reason: '区間和を「2 つの累積和の差」に分解すると、区間の数だけ計算しても O(1) ずつで済む。',
  },
  {
    id: 'binary-search',
    technique: '二分探索（答えで二分する形も含む）',
    lessonId: 'binary-search-bound',
    when: '整列済み配列の探索、または「条件を満たす最小値」を単調性で絞る',
    complexity: 'O(log n) 時間 / O(1) 空間',
    requires: { sorted: ['yes'], goal: ['exist', 'optimize', 'count'] },
    counterexample: '単調性が破れると、候補を半分に捨てる根拠がなくなる。',
    reason: '1 回の比較で候補が半分になるので、n が 2 倍になっても比較は 1 回増えるだけ。',
  },
  {
    id: 'bfs',
    technique: '幅優先探索（BFS）',
    lessonId: 'multi-source-bfs',
    when: '重みのないグラフ・グリッドで最短手数や到達可否を求める',
    complexity: 'O(V + E) 時間 / O(V) 空間',
    requires: { structure: ['graph', 'grid'], weighted: ['no'], goal: ['path', 'exist', 'optimize'] },
    counterexample: '重みがあると、近い順に訪れる保証が崩れ、最初に見つけた経路が最短でなくなる。',
    reason: '辺の重みが同じなら、キューに入れた順が距離の順になる。',
  },
  {
    id: 'dijkstra',
    technique: 'Dijkstra 法（優先度付きキュー）',
    lessonId: 'dijkstra',
    when: '重みが非負のグラフで最短距離を求める',
    complexity: 'O((V + E) log V) 時間 / O(V) 空間',
    requires: { structure: ['graph'], weighted: ['yes'], goal: ['path', 'optimize'] },
    counterexample: '負の辺があると、後から見つかった経路のほうが短くなり、確定済みの距離が覆る。',
    reason: '未確定のうち最も近い頂点は、それ以上短くならない。確定した順に広げる。',
  },
  {
    id: 'dfs',
    technique: '深さ優先探索（DFS）・再帰',
    lessonId: 'tree-dfs',
    when: '木やグラフの全体をたどる、連結成分を数える',
    complexity: 'O(V + E) 時間 / O(V) 空間（再帰の深さ）',
    requires: { structure: ['graph', 'tree'], goal: ['count', 'exist', 'path'] },
    reason: '1 本の道を最後まで進んでから戻る。訪問済みを管理すれば、同じ頂点を二度処理しない。',
  },
  {
    id: 'backtracking',
    technique: 'バックトラック（選択の木を描く）',
    lessonId: 'subsets',
    when: 'すべての組合せ・順列・分割を列挙する。入力が小さい',
    complexity: 'O(2ⁿ)〜O(n!) 時間 / O(n) 空間（深さ）',
    requires: { size: ['tiny', 'medium'], goal: ['enumerate'] },
    excludes: { size: ['large'] },
    counterexample: '入力が 20 を超えると組合せの数が爆発する。列挙そのものが目的でなければ DP を検討する。',
    reason: '「選ぶ／選ばない」を 1 段ずつ決め、行き止まりで 1 つ戻る。全パターンを漏れなく辿れる。',
  },
  {
    id: 'dp',
    technique: '動的計画法（状態を表に畳む）',
    lessonId: 'climb-stairs',
    when: '同じ部分問題が何度も現れる。最大・最小・個数を求める',
    complexity: '状態数 × 遷移（例: O(n²)）',
    requires: { structure: ['array', 'string'], goal: ['optimize', 'count'], size: ['tiny', 'medium', 'large'] },
    reason: '部分問題の答えを保存すると、同じ計算を 1 回で済ませられる。',
  },
  {
    id: 'greedy',
    technique: '貪欲法（区間スケジューリングなど）',
    lessonId: 'interval-scheduling',
    when: '区間の選択や、局所的な最善が大域的な最善になる問題',
    complexity: 'O(n log n) 時間 / O(1) 空間',
    requires: { structure: ['intervals'], goal: ['optimize', 'count'] },
    counterexample: '「今いちばん得」の選択が後で損になる問題では、貪欲は最適解を出さない。',
    reason: '終わりの早い区間を選ぶと、残りの選択肢が最も広く残る。',
  },
  {
    id: 'top-k-heap',
    technique: 'ヒープで上位 k 件を保つ',
    lessonId: 'top-k-frequent',
    when: '巨大な入力から上位 k 件だけ欲しい',
    complexity: 'O(n log k) 時間 / O(k) 空間',
    requires: { goal: ['optimize', 'count'], size: ['large', 'medium'] },
    reason: 'k 件より大きいヒープを持たなければ、全件を並べ替えずに済む。',
  },
  {
    id: 'union-find',
    technique: 'Union-Find（連結成分）',
    lessonId: 'union-find',
    when: '辺を足しながら連結かどうかを判定する',
    complexity: 'ほぼ O(1) 時間（経路圧縮 + ランク）',
    requires: { structure: ['graph'], goal: ['path', 'exist'] },
    reason: '集合の代表だけを書き換えるので、連結の判定がほぼ定数時間になる。',
  },
  {
    id: 'monotonic-stack',
    technique: '単調スタック',
    lessonId: 'daily-temperatures',
    when: '各要素について「次に大きい／小さい要素」を求める',
    complexity: 'O(n) 時間 / O(n) 空間',
    requires: { structure: ['array'], goal: ['exist', 'optimize'] },
    counterexample: '条件が「直前」ではなく「次に現れる」ものなので、単純な 1 回走査では取りこぼす。',
    reason: 'スタックに「まだ答えが決まっていない要素」を積み、決まった時点で取り出す。各要素は 1 回だけ出入りする。',
  },
  {
    id: 'bitmask-dp',
    technique: 'ビットマスク DP（部分集合を状態にする）',
    lessonId: 'bitmask-dp-tsp',
    when: '要素数 20 前後で、訪問済み集合を状態にしたい',
    complexity: 'O(2ⁿ × n²) 時間 / O(2ⁿ) 空間',
    requires: { size: ['tiny'], goal: ['optimize'] },
    excludes: { size: ['large'] },
    counterexample: 'n = 25 で 2ⁿ は 3,300 万。n が 20 を超えると現実的でない。',
    reason: '「どの要素を使ったか」を整数 1 つで表せるので、集合を状態として表に載せられる。',
  },
];

export type Answers = Partial<Record<ConditionKey, string>>;

export interface Candidate {
  rule: DiagnoseRule;
  /** 満たした条件のラベル */
  matched: string[];
  /** 未回答の条件のラベル */
  unknown: string[];
  /** 外れた条件（あれば候補から除外） */
  missing: { label: string; reason: string }[];
  excluded: boolean;
  excludedReason?: string;
  score: number;
}

function labelOf(key: ConditionKey, value: string, en = false): string {
  if (en) return OPTION_EN[key]?.[value] ?? value;
  const question = QUESTIONS.find((item) => item.key === key);
  return question?.options.find((option) => option.value === value)?.label ?? value;
}

/** 回答から候補を計算する。除外されたものも理由つきで返す。 */
export function diagnose(answers: Answers, en = false): Candidate[] {
  const candidates: Candidate[] = RULES.map((rule) => {
    const matched: string[] = [];
    const unknown: string[] = [];
    const missing: { label: string; reason: string }[] = [];
    let excluded = false;
    let excludedReason: string | undefined;

    for (const [key, values] of Object.entries(rule.requires) as [ConditionKey, string[]][]) {
      if (!values) continue;
      const answer = answers[key];
      if (answer === undefined || answer === UNKNOWN) {
        unknown.push(labelOf(key, values[0], en));
        continue;
      }
      if (values.includes(answer)) matched.push(labelOf(key, answer, en));
      else missing.push({
        label: labelOf(key, answer, en),
        reason: en
          ? `“${labelOf(key, answer, en)}” falls outside this method's premise.`
          : `「${labelOf(key, answer, en)}」はこの手法の前提から外れる。`,
      });
    }

    for (const [key, values] of Object.entries(rule.excludes ?? {}) as [ConditionKey, string[]][]) {
      const answer = answers[key];
      if (answer && answer !== UNKNOWN && values.includes(answer)) {
        excluded = true;
        excludedReason = en
          ? `“${labelOf(key, answer, en)}” is a condition this method cannot handle.`
          : `「${labelOf(key, answer, en)}」はこの手法が使えない条件。`;
      }
    }

    const total = matched.length + missing.length + unknown.length;
    const score = excluded ? 0 : total === 0 ? 0 : matched.length / total;

    return { rule, matched, unknown, missing, excluded, excludedReason, score };
  });

  return candidates
    .filter((candidate) => candidate.matched.length > 0 || candidate.excluded)
    .sort((a, b) => {
      if (a.excluded !== b.excluded) return a.excluded ? 1 : -1;
      if (b.score !== a.score) return b.score - a.score;
      return a.rule.technique.localeCompare(b.rule.technique, en ? 'en' : 'ja');
    });
}

/** 回答どうしの矛盾を検出する（断定はせず、注意として返す）。 */
export function contradictions(answers: Answers, en = false): string[] {
  const notes: string[] = [];
  if (answers.sorted === 'yes' && answers.contiguous === 'yes' && answers.negative === 'yes') {
    notes.push(
      en
        ? NOTE_EN[0]
        : '整列済み・連続区間・負の数が同時に成り立つとき、窓を「広げる／縮める」で判断できるとは限りません。累積和とハッシュの併用を検討してください。',
    );
  }
  if (answers.size === 'large' && answers.goal === 'enumerate') {
    notes.push(
      en
        ? NOTE_EN[1]
        : '入力が大きく、すべて列挙が目的の場合、出力そのものが膨大になります。数え上げや上位 k 件に置き換えられないか確認してください。',
    );
  }
  if (answers.weighted === 'yes' && answers.negative === 'yes') {
    notes.push(en ? NOTE_EN[2] : '重みに負の辺があると Dijkstra は使えません（Bellman-Ford などが必要）。');
  }
  return notes;
}
