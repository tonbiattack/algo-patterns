/**
 * void の in-place 変更教材のアダプタ。
 * 入力から第 1 引数を組み立て、呼び出し後の状態を比較する。
 */
import { buildList } from './lists.mjs';

const nums = (raw) =>
  raw.trim() === ''
    ? []
    : raw
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);

const chainToArray = (node) => {
  const out = [];
  let current = node;
  while (current) {
    out.push(current.val ?? current.Val);
    current = current.next ?? current.Next;
  }
  return out;
};

const boardRows = (raw) => raw.split('\n').map((row) => [...row.trim()]);

export default {
  'reorder-list': {
    kind: 'mutate',
    fn: 'reorderList',
    args: (raw) => [buildList(nums(raw))],
    expect: (output) => nums(output),
    normalize: (value) => chainToArray(value),
  },
  'surrounded-regions': {
    kind: 'mutate',
    fn: 'solve',
    args: (raw) => [boardRows(raw)],
    expect: (output) => output.split('/').map((row) => [...row]),
    normalize: (value) =>
      value.map((row) =>
        Array.isArray(row) ? row : [...Buffer.from(row, 'base64').toString('binary')],
      ),
  },
  'set-matrix-zeroes': {
    kind: 'mutate',
    fn: 'setZeroes',
    args: (raw) => [
      raw.split('/').map((row) => row.trim().split(/\s+/).filter(Boolean).map(Number)),
    ],
    expect: (output) =>
      output.split('/').map((row) => row.trim().split(/\s+/).filter(Boolean).map(Number)),
  },
};
