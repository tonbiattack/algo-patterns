import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function dailyTemperatures(temps: number[]): number[] {
  // answer[i] = i 日目より暖かい最初の日までの日数
  const answer = new Array(temps.length).fill(0);
  const stack: number[] = []; // まだ答えの出ていない日の index（気温は下がる順）
  for (let i = 0; i < temps.length; i++) {
    // 今日の方が暖かい間、スタックの日の答えが今日で確定する
    while (stack.length > 0 && temps[stack[stack.length - 1]] < temps[i]) {
      const j = stack.pop();
      answer[j] = i - j;
    }
    // 今日はまだ答えが出ていないので積む
    stack.push(i);
  }
  return answer;
}`;

function run(raw: string): Trace {
  const temps = parseNumberList(raw, { min: -50, max: 50, name: '気温' });
  const t = new TraceBuilder();
  const answer = temps.map(() => 0);
  const stack: number[] = [];

  const frame = (current: number | null, popped: number | null = null) => ({
    arrays: [
      arr(temps, {
        label: '気温',
        marks: temps.map((_, i) => ({
          index: i,
          tone: i === current ? ('active' as const) : popped === i ? ('warn' as const) : stack.includes(i) ? ('compare' as const) : ('muted' as const),
        })),
      }),
      arr(stack, { label: '待機中の index（気温は下がる順）' }),
      arr(answer, { label: 'answer（あと何日で暖かくなるか）' }),
    ],
  });

  t.push(3, `${temps.length} 日分の気温を読む。各日について「次に暖かくなる日」を求める。`, frame(null), {
    vars: vars(['日数', temps.length]),
  });

  for (let i = 0; i < temps.length; i++) {
    t.push(5, `${i} 日目（${temps[i]}℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。`, frame(i), {
      vars: vars(['i', i], ['今日', temps[i]]),
    });
    while (stack.length > 0 && temps[stack[stack.length - 1]] < temps[i]) {
      const j = stack.pop() as number;
      answer[j] = i - j;
      t.push(8, `${j} 日目（${temps[j]}℃）は今日（${temps[i]}℃）が初めての暖かい日。${i - j} 日後と確定。`, frame(i, j), {
        vars: vars(['j', j], ['answer', `${i - j}`]),
      });
    }
    stack.push(i);
    t.push(12, `今日（${i} 日目）はまだ答えが出ないのでスタックに積む。`, frame(i), {
      vars: vars(['stack', stack.join(',') || '空']),
    });
  }

  t.push(14, '全日を処理した。スタックに残った日は、それより暖かい日が来ないので 0 のまま。', frame(null), {
    vars: vars(['答え', answer.join(' ')]),
  });
  return t.done(answer.join(' '));
}

export const dailyTemperatures: Lesson = {
  id: 'daily-temperatures',
  plate: 195,
  title: 'Daily Temperatures',
  pattern: '単調スタック（次のより大きい要素）',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '各日について「その日より暖かくなる最初の日まで何日待つか」を、気温が下がる順のスタックで一度に求める。',
  tags: ['スタック', '単調スタック', '配列', '次の大きい要素'],
  problem:
    '毎日の気温が配列で与えられる。それぞれの日について、その日より気温が高い最初の日が何日後かを求めよ。そのような日が無ければ 0 とする。\n\n入力はカンマ区切りの気温。出力は各日の待ち日数をスペース区切りで返す。',
  inputSpec: '1 行で気温をカンマ区切りで入力する。例: 73,74,75,71,69,72,76,73',
  outputSpec: '各日の待ち日数をスペース区切りで返す。例: 1 1 4 2 1 1 0 0',
  constraints: ['日数は 1〜20', '気温は -50〜50 の整数'],
  applicability: [
    '「次のより大きい要素」までの距離を全要素について知りたい。',
    '各要素を右から見ると O(n²) になるが、単調スタックなら O(n)。',
    '答えが出るまで index を保留しておける。',
  ],
  counterexamples: [
    '「次のより小さい要素」を求めたい場合は比較の向きを逆にする。',
    '値そのものではなく距離が欲しいので、スタックには値ではなく index を積む。',
  ],
  insight:
    'スタックに「まだ答えの出ていない日」を、気温が単調に下がる順で積む。今日の気温がスタックの上より高いなら、その日は今日が初めての暖かい日。pop して距離 i-j を確定し、これを今日より寒い日が続く限り繰り返す。各 index は 1 回だけ積まれ 1 回だけ降りるので O(n)。',
  pitfalls: [
    'スタックに気温の値だけを積み、何日後かの計算に index が使えない。',
    '今日より寒い日まで pop してしまい、答えを早く確定してしまう。',
    '暖かい日が来ない日を 0 のままにせず、未確定のまま出力する。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: 'n は日数。各 index は高々 1 回 push / pop される。' },
  bruteForce: {
    name: '各日から右へ線形探索',
    time: 'O(n²)',
    space: 'O(1)',
    description: '各日について右隣を順に見て、最初に気温が高くなる日を探す。n が小さいときは単純だが、単調スタックなら 1 回の走査で済む。',
  },
  defaultInput: '73,74,75,71,69,72,76,73',
  presets: [
    { label: '基本', input: '73,74,75,71,69,72,76,73' },
    { label: '単調増加', input: '30,40,50,60' },
    { label: '単調減少', input: '60,50,40,30' },
  ],
  code: { ts: CODE_TS, python: `def daily_temperatures(temps):
    answer = [0] * len(temps)
    stack = []  # まだ答えの出ていない日の index
    for i, temp in enumerate(temps):
        while stack and temps[stack[-1]] < temp:
            j = stack.pop()
            answer[j] = i - j
        stack.append(i)
    return answer`, go: `func dailyTemperatures(temps []int) []int {
    answer := make([]int, len(temps))
    stack := []int{}
    for i, temp := range temps {
        for len(stack) > 0 && temps[stack[len(stack)-1]] < temp {
            j := stack[len(stack)-1]
            stack = stack[:len(stack)-1]
            answer[j] = i - j
        }
        stack = append(stack, i)
    }
    return answer
}` },
  run,
  cases: [
    { label: '基本', input: '73,74,75,71,69,72,76,73', expect: '1 1 4 2 1 1 0 0' },
    { label: '単調増加', input: '30,40,50,60', expect: '1 1 1 0' },
    { label: '単調減少', input: '60,50,40,30', expect: '0 0 0 0' },
    { label: '同じ気温', input: '50,50,50', expect: '0 0 0' },
  ],
  related: ['largest-rectangle', 'sliding-window-max', 'min-stack'],
};
