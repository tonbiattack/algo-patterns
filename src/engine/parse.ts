/** 入力欄の文字列を教材ごとの型へ変換する共通パーサー。エラーは利用者向けの日本語で返す。 */

export class InputError extends Error {}

function fail(message: string): never {
  throw new InputError(message);
}

function stripBrackets(raw: string): string {
  return raw.trim().replace(/^\[/, '').replace(/\]$/, '');
}

/** "3, 1, 4" / "[3,1,4]" / 空白・改行区切り → number[] */
export function parseNumberList(raw: string, options: { min?: number; max?: number; name?: string } = {}): number[] {
  const text = stripBrackets(raw);
  if (text.trim() === '') fail(`${options.name ?? '数列'}が空です。数値をカンマ区切りで入力してください（例: 3, 1, 4）。`);
  const parts = text
    .split(/[\s,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const values = parts.map((part) => {
    if (!/^-?\d+$/.test(part)) fail(`「${part}」は整数ではありません。整数をカンマ区切りで入力してください。`);
    return Number(part);
  });
  if (options.min !== undefined && values.length < options.min) {
    fail(`${options.name ?? '数列'}は ${options.min} 個以上必要です（現在 ${values.length} 個）。`);
  }
  if (options.max !== undefined && values.length > options.max) {
    fail(`${options.name ?? '数列'}は ${options.max} 個までにしてください（現在 ${values.length} 個）。`);
  }
  return values;
}

/** カンマ区切りの数列を表示用に整える。 */
export function formatNumberList(values: number[]): string {
  return values.join(', ');
}

/** 1 つの文字列。前後の引用符は外す。 */
export function parseText(raw: string, options: { min?: number; max?: number; name?: string; allowSpace?: boolean } = {}): string {
  let text = raw.trim();
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'")) ||
    (text.startsWith('「') && text.endsWith('」'))
  ) {
    text = text.slice(1, -1);
  }
  if (text.length < (options.min ?? 0)) {
    fail(`${options.name ?? '文字列'}は ${options.min} 文字以上にしてください（現在 ${text.length} 文字）。`);
  }
  if (options.max !== undefined && text.length > options.max) {
    fail(`${options.name ?? '文字列'}は ${options.max} 文字までにしてください（現在 ${text.length} 文字）。`);
  }
  if (!options.allowSpace && /\s/.test(text)) {
    fail('空白を含めずに、1 続きの文字列として入力してください（例: level）。');
  }
  return text;
}

/** 改行または ";" で行、カンマ・空白で列。"1 2; 3 4" 形式。 */
export function parseNumberMatrix(raw: string, options: { name?: string; minRows?: number; minCols?: number } = {}): number[][] {
  const text = raw.trim();
  if (text === '') fail(`${options.name ?? '表'}が空です。1 行目に空白区切りで数値を入力してください（例: 1 2 / 3 4）。`);
  const rows = text
    .split(/\n|;/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line
        .replace(/^\[/, '')
        .replace(/\]$/, '')
        .split(/[\s,]+/)
        .filter(Boolean)
        .map((part) => {
          if (!/^-?\d+$/.test(part)) fail(`「${part}」は整数ではありません。各行を整数の空白区切りで入力してください。`);
          return Number(part);
        }),
    );
  const width = rows[0].length;
  if (rows.some((row) => row.length !== width)) {
    fail('すべての行の列数を揃えてください（例: 1 2 / 3 4）。');
  }
  if (rows.length < (options.minRows ?? 1) || width < (options.minCols ?? 1)) {
    fail(`${options.name ?? '表'}は ${options.minRows ?? 1} 行 × ${options.minCols ?? 1} 列以上にしてください。`);
  }
  return rows;
}

/** "1-3, 2-6" 形式の区間。半角・全角ハイフンと "1..3" を受け付ける。 */
export function parseIntervals(raw: string): { start: number; end: number }[] {
  const text = stripBrackets(raw);
  if (text.trim() === '') fail('区間が空です（例: 1-3, 2-6）。');
  return text.split(',').map((token) => {
    const part = token.trim();
    const match = part.match(/^(-?\d+)\s*(?:-|–|—|\.\.|〜|~)\s*(-?\d+)$/);
    if (!match) fail(`「${part}」を区間として読めません（例: 1-3, 2-6）。`);
    const start = Number(match[1]);
    const end = Number(match[2]);
    if (start > end) fail(`区間 ${part} は開始が終了より後になっています。start <= end にしてください。`);
    return { start, end };
  });
}

/** 辺リスト。無向は "A-B"、有向は "A->B"。 */
export function parseEdges(
  raw: string,
  options: { directed?: boolean; name?: string } = {},
): { nodes: string[]; edges: { from: string; to: string }[] } {
  const tokens = stripBrackets(raw)
    .split(/[,\n]/)
    .map((token) => token.trim())
    .filter(Boolean);
  if (tokens.length === 0) fail('辺が空です（例: A-B, B-C）。');
  const nodes: string[] = [];
  const see = (id: string) => {
    if (!nodes.includes(id)) nodes.push(id);
  };
  const edges: { from: string; to: string }[] = [];
  for (const token of tokens) {
    const match = token.match(/^([A-Za-z0-9_]+)\s*(->|-|–|—)\s*([A-Za-z0-9_]+)$/);
    if (!match) fail(`「${token}」を辺として読めません（例: A-B または A->B）。`);
    const [, from, arrow, to] = match;
    if (from === to) fail(`「${token}」は自己ループです。自分自身への辺は使えません。`);
    const directed = arrow === '->';
    if (options.directed && !directed) {
      fail(`有向辺が必要です。「${token}」を ${from}->${to} のように書いてください。`);
    }
    if (!options.directed && directed) {
      fail(`無向辺として扱います。矢印を外して「${from}-${to}」と書いてください。`);
    }
    see(from);
    see(to);
    edges.push({ from, to });
  }
  if (options.name && nodes.length < 2) fail(`${options.name}には 2 つ以上の頂点が必要です。`);
  return { nodes, edges };
}

/** レベル順配列。null を含められる: [3, 9, 20, null, null, 15, 7] */
export function parseLevelOrder(raw: string): (number | null)[] {
  const text = stripBrackets(raw);
  if (text.trim() === '') fail('木が空です。レベル順に値を並べてください（例: 3, 9, 20, null, null, 15, 7）。');
  const values = text.split(/[\s,]+/).filter(Boolean).map((part) => {
    if (/^(null|None|×|-)$/i.test(part)) return null;
    if (!/^-?\d+(\.\d+)?$/.test(part)) fail(`「${part}」は数値または null ではありません。`);
    return Number(part);
  });
  if (values[0] === null) fail('根（先頭の値）は null にできません。');
  return values;
}

/** Map 用の "[a,b]" 形式の整数配列。 */
export function parsePairs(raw: string): [number, number][] {
  const text = stripBrackets(raw);
  if (text.trim() === '') fail('ペアが空です（例: 1-2, 3-4）。');
  return text.split(',').map((token) => {
    const match = token.trim().match(/^(-?\d+)\s*[-:]\s*(-?\d+)$/);
    if (!match) fail(`「${token.trim()}」をペアとして読めません（例: 1-2, 3-4）。`);
    return [Number(match[1]), Number(match[2])];
  });
}

export function parseInteger(raw: string, options: { min?: number; max?: number; name?: string } = {}): number {
  const text = raw.trim();
  if (!/^-?\d+$/.test(text)) fail(`${options.name ?? '数値'}は整数で入力してください。`);
  const value = Number(text);
  if (options.min !== undefined && value < options.min) fail(`${options.name ?? '数値'}は ${options.min} 以上にしてください。`);
  if (options.max !== undefined && value > options.max) fail(`${options.name ?? '数値'}は ${options.max} 以下にしてください。`);
  return value;
}
