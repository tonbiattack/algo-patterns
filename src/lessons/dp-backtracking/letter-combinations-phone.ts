import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const MAP: Record<string, string> = {
  '2': 'abc',
  '3': 'def',
  '4': 'ghi',
  '5': 'jkl',
  '6': 'mno',
  '7': 'pqrs',
  '8': 'tuv',
  '9': 'wxyz',
};

function parse(raw: string): string {
  const s = parseText(raw, { min: 1, max: 4, name: '数字列' });
  if (!/^[2-9]+$/.test(s)) {
    throw new InputError('数字列は 2〜9 のみで入力してください（例: 23）。');
  }
  return s;
}

export function solve(digits: string): string[] {
  if (digits.length === 0) return [];
  let res: string[] = [''];
  for (const d of digits) {
    const letters = MAP[d];
    const next: string[] = [];
    for (const prefix of res) {
      for (const ch of letters) next.push(prefix + ch);
    }
    res = next;
  }
  return res;
}

function run(raw: string): Trace {
  const digits = parse(raw);
  const t = new TraceBuilder();
  const ds = digits.split('');
  const labels = ds.map((d) => MAP[d]);

  t.push(1, `数字列 "${digits}" から作れる文字の組み合わせを列挙する。`, {
    arrays: [arr(ds, { label: 'digits', subLabels: labels })],
  }, { vars: vars(['digits', `"${digits}"`]) });

  let res: string[] = [''];
  t.push(2, '空文字 "" から開始する。', {
    arrays: [arr(ds, { label: 'digits', subLabels: labels })],
  }, { vars: vars(['result', '[""]']) });

  for (let i = 0; i < ds.length; i++) {
    const d = ds[i];
    const letters = MAP[d];
    const next: string[] = [];
    t.push(4, `数字 '${d}' (${letters}) を処理。既存の各接頭辞に ${letters.length} 文字を付ける。`, {
      arrays: [arr(ds, {
        label: 'digits',
        subLabels: labels,
        marks: ds.map((_, j) => ({ index: j, tone: j === i ? 'active' as const : j < i ? 'done' as const : 'muted' as const })),
        pointers: [ptr(i, `d='${d}'`, 'active')],
      })],
    }, { vars: vars(['digit', d], ['letters', letters], ['直前の個数', res.length]) });

    for (const prefix of res) {
      for (const ch of letters) next.push(prefix + ch);
    }
    res = next;

    const show = res.length <= 12 ? res.join(', ') : res.slice(0, 12).join(', ') + ', ...';
    t.push(8, `'${d}' を反映すると ${res.length} 個になる。`, {
      arrays: [arr(ds, {
        label: 'digits',
        subLabels: labels,
        marks: ds.map((_, j) => ({ index: j, tone: j <= i ? 'done' as const : 'muted' as const })),
      })],
    }, { vars: vars(['個数', res.length], ['result', show]) });
  }

  const output = res.join(' ');
  t.push(10, `全ての数字を処理した。${res.length} 通り。`, {
    arrays: [arr(ds, { label: 'digits', subLabels: labels, marks: ds.map((_, i) => ({ index: i, tone: 'done' as const })) })],
  }, { vars: vars(['output', output, 'done']) });

  return t.done(output);
}

export const letterCombinationsPhone: Lesson = {
  id: 'letter-combinations-of-a-phone-number',
  plate: 154,
  title: 'Letter Combinations of a Phone Number',
  pattern: '数字→文字の直積',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '電話キーパッドの数字列から、各桁の候補文字を直積的に展開して全組み合わせを作る。',
  tags: ['バックトラック', '直積', '文字列', '列挙'],
  problem:
    '2〜9 の数字列が与えられる。各数字は電話キーパッドの文字に対応する（2=abc, 3=def, 4=ghi, 5=jkl, 6=mno, 7=pqrs, 8=tuv, 9=wxyz）。\n\n数字列が表す文字の組み合わせをすべて返せ。',
  inputSpec: '2〜9 の数字列（例: "23"）。長さは 1〜4 を想定。',
  outputSpec: '組み合わせを空白区切りで並べる（例: ad ae af bd be bf cd ce cf）。',
  constraints: ['1 ≤ digits.length ≤ 4', 'digits は 2〜9 のみ'],
  applicability: [
    '各位置が独立した候補集合を持ち、その直積を列挙したいとき',
    '桁ごとに候補を展開する反復・DFS のどちらでも解ける',
  ],
  counterexamples: [
    '候補が入力に依存して動的に変わる制約問題は単純な直積では足りない',
    '組み合わせ数が大きいと出力自体が爆発する',
  ],
  insight:
    'i 桁目の候補は前の桁までの結果に影響されない。だから「これまでの接頭辞すべて × 今の桁の文字」で順に広げると、漏れなく重複なく全列挙できる。',
  pitfalls: [
    '数字 7 と 9 は 4 文字（pqrs, wxyz）で、3 文字と決め打ちすると誤る',
    '空入力の扱い（空配列を返す）を仕様に合わせる',
    '順序は「桁の順 × 各桁内の文字順」で決まる',
  ],
  complexity: { time: 'O(4^n * n)', space: 'O(4^n * n)', note: 'n は桁数。各組み合わせの長さ n のコピーも含む' },
  defaultInput: '23',
  presets: [
    { label: '基本', input: '23' },
    { label: '1桁', input: '2' },
    { label: '4文字キー', input: '79' },
  ],
  code: {
    ts: `const MAP: Record<string, string> = {
  '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
  '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
};

function letterCombinations(digits: string): string[] {
  if (digits.length === 0) return [];
  let res: string[] = [''];
  for (const d of digits) {
    const letters = MAP[d];
    const next: string[] = [];
    for (const prefix of res) {
      for (const ch of letters) {
        next.push(prefix + ch);
      }
    }
    res = next;
  }
  return res;
}`,
    python: `MAP = {
    '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
    '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
}

def letter_combinations(digits):
    if not digits:
        return []
    res = ['']
    for d in digits:
        letters = MAP[d]
        next_res = []
        for prefix in res:
            for ch in letters:
                next_res.append(prefix + ch)
        res = next_res
    return res`,
    go: `func letterCombinations(digits string) []string {
  if len(digits) == 0 {
    return []string{}
  }
  mp := map[byte]string{
    '2': "abc", '3': "def", '4': "ghi", '5': "jkl",
    '6': "mno", '7': "pqrs", '8': "tuv", '9': "wxyz",
  }
  res := []string{""}
  for i := 0; i < len(digits); i++ {
    letters := mp[digits[i]]
    next := []string{}
    for _, prefix := range res {
      for j := 0; j < len(letters); j++ {
        next = append(next, prefix+string(letters[j]))
      }
    }
    res = next
  }
  return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '23', expect: 'ad ae af bd be bf cd ce cf' },
    { label: '1桁', input: '2', expect: 'a b c' },
    { label: '4文字キー', input: '79', expect: 'pw px py pz qw qx qy qz rw rx ry rz sw sx sy sz' },
    { label: '2桁別', input: '34', expect: 'dg dh di eg eh ei fg fh fi' },
  ],
  related: ['subsets', 'combinations'],
};
