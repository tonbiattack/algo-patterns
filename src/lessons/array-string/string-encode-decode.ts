import type { Lesson } from '../../engine/lesson';
import { arr, vars, TraceBuilder } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parseStrings(raw: string): string[] {
  const text = raw.trim();
  if (text === '') return [];
  if (text === '[]') return [];
  // format: ["hello","world"] or hello | world
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed) || parsed.some((x) => typeof x !== 'string')) {
        throw new Error('bad');
      }
      if (parsed.length > 10) throw new InputError('文字列は 10 個までです。');
      return parsed;
    } catch {
      throw new InputError('入力は ["hello","world"] 形式か、hello | world 形式で指定してください。');
    }
  }
  const parts = text.split(/\s*\|\s*/);
  if (parts.length > 10) throw new InputError('文字列は 10 個までです。');
  return parts;
}

function formatStrings(strs: string[]): string {
  return `[${strs.map((s) => `"${s}"`).join(', ')}]`;
}

function run(raw: string): Trace {
  const strs = parseStrings(raw);
  const b = new TraceBuilder();
  const tokens: string[] = [];

  b.push(2, `入力は ${strs.length} 個の文字列。長さプレフィックス方式で連結する。`, {
    arrays: [arr(strs, { label: 'strings' })],
  }, { vars: vars(['count', strs.length]) });

  let encoded = '';
  for (let i = 0; i < strs.length; i++) {
    const s = strs[i];
    const token = `${s.length}#${s}`;
    b.push(4, `i=${i}: "${s}" の長さは ${s.length}。トークン "${token}" を作る。`, {
      arrays: [
        arr(strs, { label: 'strings', pointers: [{ index: i, label: 'i' }], marks: [{ index: i, tone: 'active' }] }),
        arr(tokens, { label: 'tokens' }),
      ],
    }, { vars: vars(['i', i], ['len', s.length], ['token', token]) });

    encoded += token;
    tokens.push(token);
    b.push(4, `エンコード結果に追加する。encoded = "${encoded}"`, {
      arrays: [
        arr(strs, { label: 'strings', pointers: [{ index: i, label: 'i' }], marks: [{ index: i, tone: 'done' }] }),
        arr(tokens, { label: 'tokens', marks: [{ index: tokens.length - 1, tone: 'done' }] }),
      ],
    }, { vars: vars(['encoded', encoded, 'compare']) });
  }

  b.push(6, `エンコード完了: "${encoded}"。次にデコードで復元を確認する。`, {
    arrays: [arr(tokens, { label: 'tokens' })],
  }, { vars: vars(['encoded', encoded, 'done']) });

  // decode trace
  const decoded: string[] = [];
  let i = 0;
  while (i < encoded.length) {
    let j = i;
    while (j < encoded.length && encoded[j] !== '#') j++;
    const lenStr = encoded.slice(i, j);
    const len = Number(lenStr);
    const start = j + 1;
    const end = start + len;
    const word = encoded.slice(start, end);
    b.push(19, `位置 ${i} から '#' まで読む。長さ = ${lenStr}。`, {
      arrays: [arr(tokens, { label: 'tokens' }), arr(decoded, { label: 'decoded' })],
    }, { vars: vars(['i', i], ['len', len, 'compare']) });

    decoded.push(word);
    b.push(22, `長さ ${len} 文字ぶん読むと "${word}"。decoded に追加する。`, {
      arrays: [arr(tokens, { label: 'tokens' }), arr(decoded, { label: 'decoded', marks: [{ index: decoded.length - 1, tone: 'done' }] })],
    }, { vars: vars(['word', word, 'done'], ['nextI', end]) });
    i = end;
  }

  const output = `${encoded} => ${formatStrings(decoded)}`;
  b.push(26, `復元結果は ${formatStrings(decoded)}。元の配列と一致する。`, {
    arrays: [arr(decoded, { label: 'decoded' })],
  }, { vars: vars(['output', formatStrings(decoded), 'done']) });

  return b.done(output);
}

export const stringEncodeDecode: Lesson = {
  id: 'encode-and-decode-strings',
  plate: 103,
  title: 'Encode and Decode Strings',
  pattern: '長さプレフィックス',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '文字列配列を 1 本の文字列に安全に直列化し、長さプレフィックスで曖昧さなく復元する。',
  tags: ['string', 'encoding', 'prefix-length'],
  problem:
    '文字列の配列を 1 つの文字列にエンコードし、元の配列にデコードせよ。文字列には任意の文字（区切り文字を含む）が現れうるため、単純な区切り文字結合では壊れる。',
  inputSpec: '文字列配列を JSON 風に ["hello","world"] と書くか、hello | world のように " | " 区切りで書く。空配列は []。',
  outputSpec: '「エンコード結果 => 復元後の配列」を返す。例: 5#hello5#world => ["hello", "world"]',
  constraints: [
    '0 <= strs.length <= 200（可視化入力は 10 個まで）',
    '0 <= strs[i].length <= 200',
    'strs[i] は任意の ASCII/Unicode 文字を含みうる',
  ],
  applicability: [
    '区切り文字がデータ中に現れうるとき（単純 join が使えない）。',
    'ストリームとして 1 本の文字列に詰めて、後で元の境界を復元したいとき。',
  ],
  counterexamples: [
    '文字列が特定文字（例: カンマ）を絶対に含まないと保証できるなら単純 join でもよい。',
    '可読なテキスト形式が必要なら JSON や CSV のエスケープ規則を使う方が適切な場合がある。',
  ],
  insight:
    '各文字列の前に「長さ + 区切り記号」を付けると、内容に何が含まれていても次の境界が一意に決まる。デコーダは長さを読んでその文字数だけ切り出すので、内容の解釈に依存しない。',
  pitfalls: [
    '区切り文字だけで分割すると、文字列内の同じ文字で壊れる。',
    '長さはバイト数ではなく文字数/コード単位の定義を揃える（この実装は JS の length を使う）。',
    'デコード時は長さ分だけ正確に切り出し、残りから次の長さを読む。',
  ],
  complexity: {
    time: 'O(N)',
    space: 'O(N)',
    note: 'N は全文字列の総文字数。各文字を定数回ずつ処理する。',
  },
  defaultInput: '["hello","world"]',
  presets: [
    { label: '基本', input: '["hello","world"]' },
    { label: '区切り文字を含む', input: '["a#b","c|d",""]' },
    { label: '空文字を含む', input: '["",""]' },
  ],
  code: {
    ts: `function encode(strs: string[]): string {
  let out = '';
  for (const s of strs) {
    out += String(s.length) + '#' + s;
  }
  return out;
}

function decode(s: string): string[] {
  const res: string[] = [];
  let i = 0;

  while (i < s.length) {
    let j = i;
    while (j < s.length && s[j] !== '#') {
      j++;
    }

    const len = Number(s.slice(i, j));
    const start = j + 1;
    const end = start + len;
    res.push(s.slice(start, end));
    i = end;
  }

  return res;
}`,
    python: `def encode(strs):
    out = []
    for s in strs:
        out.append(str(len(s)))
        out.append('#')
        out.append(s)
    return ''.join(out)


def decode(s):
    res = []
    i = 0

    while i < len(s):
        j = i
        while j < len(s) and s[j] != '#':
            j += 1

        length = int(s[i:j])
        start = j + 1
        end = start + length
        res.append(s[start:end])
        i = end

    return res`,
    go: `func encode(strs []string) string {
	var b strings.Builder
	for _, s := range strs {
		b.WriteString(strconv.Itoa(len(s)))
		b.WriteByte('#')
		b.WriteString(s)
	}
	return b.String()
}

func decode(s string) []string {
	res := []string{}
	i := 0

	for i < len(s) {
		j := i
		for j < len(s) && s[j] != '#' {
			j++
		}

		length, _ := strconv.Atoi(s[i:j])
		start := j + 1
		end := start + length
		res = append(res, s[start:end])
		i = end
	}

	return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '["hello","world"]', expect: '5#hello5#world => ["hello", "world"]' },
    { label: '区切り文字を含む', input: '["a#b","c|d",""]', expect: '3#a#b3#c|d0# => ["a#b", "c|d", ""]' },
    { label: '空配列', input: '[]', expect: ' => []' },
  ],
};
