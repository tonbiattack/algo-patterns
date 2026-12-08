import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): string {
  const s = parseText(raw, { name: 's', min: 1, max: 26, allowSpace: false });
  if (!/^[a-z]+$/.test(s)) {
    throw new InputError('s は英小文字（a-z）のみで入力してください。');
  }
  return s;
}

const CODE_TS = `function partitionLabels(s: string): number[] {
  const last: Record<string, number> = {};
  for (let i = 0; i < s.length; i++) {
    last[s[i]] = i;
  }
  const res: number[] = [];
  let start = 0;
  let end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s[i]]);
    if (i === end) {
      res.push(end - start + 1);
      start = i + 1;
    }
  }
  return res;
}`;

const CODE_PYTHON = `def partition_labels(s: str) -> list[int]:
    last = {ch: i for i, ch in enumerate(s)}
    res = []
    start = 0
    end = 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            res.append(end - start + 1)
            start = i + 1
    return res`;

const CODE_GO = `func partitionLabels(s string) []int {
    last := map[byte]int{}
    for i := 0; i < len(s); i++ {
        last[s[i]] = i
    }
    res := []int{}
    start := 0
    end := 0
    for i := 0; i < len(s); i++ {
        if last[s[i]] > end {
            end = last[s[i]]
        }
        if i == end {
            res = append(res, end-start+1)
            start = i + 1
        }
    }
    return res
}`;

function run(raw: string): Trace {
  const s = parse(raw);
  const t = new TraceBuilder();
  const chars = s.split('');
  const last: Record<string, number> = {};
  for (let i = 0; i < s.length; i++) {
    last[s[i]] = i;
  }

  const lastPairs = Object.keys(last)
    .sort()
    .map((k) => `${k}:${last[k]}`)
    .join(' ');

  t.push(2, '各文字が最後に現れる位置 last を記録する。区間の終端は「その区間に含まれる文字の last の最大値」で決まる。', {
    arrays: [arr(chars, { label: '文字列 s' })],
  }, { vars: vars(['s', `"${s}"`], ['last', lastPairs]) });

  const res: number[] = [];
  let start = 0;
  let end = 0;

  t.push(6, 'start=0, end=0 から左へ走査する。', {
    arrays: [arr(chars, { label: '文字列 s', pointers: [ptr(0, 'i')] })],
  }, { vars: vars(['start', start], ['end', end], ['res', '[]']) });

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const prevEnd = end;
    end = Math.max(end, last[ch]);

    t.push(9, `i=${i} の文字 '${ch}' の最後の出現は ${last[ch]}。end を max(${prevEnd}, ${last[ch]}) = ${end} に更新。`, {
      arrays: [
        arr(chars, {
          label: '文字列 s',
          pointers: [ptr(i, 'i')],
          ranges: [{ from: start, to: end, label: '現在の区間', tone: 'compare' }],
          marks: [{ index: last[ch], tone: 'active' }],
        }),
      ],
    }, { vars: vars(['i', i], ['ch', ch], ['last[ch]', last[ch]], ['end', end, end > prevEnd ? 'active' : 'muted']) });

    if (i === end) {
      const size = end - start + 1;
      res.push(size);
      t.push(11, `i が end(${end}) に到達。区間 [${start}..${end}] の中の文字はすべて区間内で完結する。サイズ ${size} を追加。`, {
        arrays: [
          arr(chars, {
            label: '文字列 s',
            pointers: [ptr(i, 'i')],
            ranges: [{ from: start, to: end, label: '確定した区間', tone: 'done' }],
          }),
        ],
      }, { vars: vars(['区間', `"${s.slice(start, end + 1)}"`, 'done'], ['size', size, 'done'], ['res', `[${res.join(', ')}]`]) });
      start = i + 1;
      if (start < s.length) {
        t.push(12, `次の区間の start を ${start} に進める。`, {
          arrays: [arr(chars, { label: '文字列 s', pointers: [ptr(start, 'start')] })],
        }, { vars: vars(['start', start], ['end', end]) });
      }
    }
  }

  const out = res.join(' ');
  t.push(16, `走査完了。区間サイズは [${res.join(', ')}]。`, {
    arrays: [
      arr(chars, {
        label: '文字列 s',
        marks: chars.map((_, idx) => ({ index: idx, tone: 'done' as const })),
      }),
    ],
  }, { vars: vars(['答え', out, 'done']) });

  return t.done(out);
}

export const partitionLabels: Lesson = {
  id: 'partition-labels',
  plate: 172,
  title: 'Partition Labels',
  pattern: '貪欲法（最後の出現位置で区間を伸ばす）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各文字の最後の出現位置を記録し、走査しながら区間の終端を伸ばす。現在位置が終端に達したらそこで区間を確定する。',
  tags: ['greedy', 'string', 'hash-map'],
  problem:
    '文字列 s が与えられる。同じ文字が2つ以上の区間にまたがらないように s をできるだけ多くの区間に分割し、各区間の長さを順に返せ。',
  inputSpec: '英小文字の文字列 s（例: ababcbacadefegdehijhklij）',
  outputSpec: '各区間の長さをスペース区切りで返す（例: 9 7 8）。',
  constraints: ['1 <= s.length <= 26（図示のため）', 's は英小文字のみ'],
  applicability: [
    '「同じ要素を同じグループに閉じ込める」分割をしたいとき。',
    '各要素の最後の出現位置が分かれば区間の境界が決まるとき。',
    '左から1回走査で貪欲に確定できるとき。',
  ],
  counterexamples: [
    '区間数ではなく別の基準（辞書順最小など）を最適化したい場合は条件が変わる。',
    '同じ文字がまたがってよいなら単純な分割問題になる。',
    'ストリームで最後の出現位置が事前に分からない場合はこの二段構えが使えない。',
  ],
  insight:
    '区間に文字 c が含まれるなら、その区間は c の最後の出現位置まで少なくとも伸ばす必要がある。左から走査して end = max(end, last[s[i]]) を更新し続け、i == end になった時点で区間内のどの文字も外に現れないことが保証されるので、そこで切るのが最も貪欲（=細かく切れる）。',
  pitfalls: [
    '各文字の「最初」ではなく「最後」の出現位置を見る。',
    'end は縮めない。区間内に現れた文字の last の最大値を常に維持する。',
    '区間を切ったら start を i+1 に進める。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '英小文字26種の last テーブルは定数サイズ。走査は1回。' },
  bruteForce: {
    name: '全ての分割を試す',
    time: 'O(2^n * n)',
    space: 'O(n)',
    description: '切る/切らないを全探索して条件を満たす分割のうち最多区間を探すと指数時間。',
  },
  defaultInput: 'ababcbacadefegdehijhklij',
  presets: [
    { label: '基本', input: 'ababcbacadefegdehijhklij' },
    { label: '全部同じ', input: 'aaaaa' },
    { label: '全部別', input: 'abcd' },
  ],
  code: {
    ts: CODE_TS,
    python: CODE_PYTHON,
    go: CODE_GO,
  },
  run,
  cases: [
    { label: '基本', input: 'ababcbacadefegdehijhklij', expect: '9 7 8' },
    { label: '全部同じ', input: 'aaaaa', expect: '5' },
    { label: '全部別', input: 'abcd', expect: '1 1 1 1' },
    { label: '2区間', input: 'abaccbdeffed', expect: '6 6' },
  ],
  related: ['jump-game-ii', 'gas-station'],
};
