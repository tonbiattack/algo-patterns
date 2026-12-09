/**
 * 連結リスト（ListNode）を引数・戻り値に取る教材のアダプタ。
 * 入力は `1, 2, 3` のような値の並び。`|` 区切りで複数のリストを渡す。
 */

const nums = (raw) =>
  raw.trim() === ''
    ? []
    : raw
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);

export function buildList(values) {
  const dummy = { val: 0, next: null };
  let tail = dummy;
  for (const value of values) {
    tail.next = { val: value, next: null };
    tail = tail.next;
  }
  return dummy.next;
}

export function listToArray(head) {
  const out = [];
  let node = head;
  while (node) {
    out.push(node.val ?? node.Val);
    node = node.next ?? node.Next;
  }
  return out;
}

const list = (raw) => buildList(nums(raw));

export default {
  'reverse-linked-list': {
    fn: 'reverseList',
    args: (raw) => [list(raw)],
    expect: (output) => nums(output),
    normalize: listToArray,
  },
  'merge-two-sorted-lists': {
    fn: 'mergeTwoLists',
    args: (raw) => raw.split('|').map((part) => list(part)),
    expect: (output) => nums(output),
    normalize: listToArray,
  },
  'merge-k-sorted-lists': {
    fn: 'mergeKLists',
    // 3 言語ともリストの配列を 1 引数で受け取る。
    args: (raw) => [raw.split('|').map((part) => list(part))],
    expect: (output) => nums(output),
    normalize: listToArray,
  },
  'reverse-nodes-in-k-group': {
    fn: 'reverseKGroup',
    args: (raw) => {
      const [values, k] = raw.split('|');
      return [list(values), Number(k)];
    },
    expect: (output) => nums(output),
    normalize: listToArray,
  },
  'add-two-numbers': {
    fn: 'addTwoNumbers',
    args: (raw) => raw.split('|').map((part) => nums(part)),
    expect: (output) => nums(output),
  },
  'remove-nth-node-from-end-of-list': {
    fn: 'removeNthFromEnd',
    args: (raw) => {
      const [values, n] = raw.split('|');
      return [nums(values), Number(n)];
    },
    expect: (output) => nums(output),
  },
};
