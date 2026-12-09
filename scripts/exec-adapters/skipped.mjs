// 実行テストを持たない教材と、その理由。
// ここに書かれていない教材にアダプタが無い場合、verify-exec.mjs は失敗する。
// 代替検証: src/lessons/lessons.test.ts が全ケースを run() して期待値と照合している。
export const SKIPPED = {
  'clone-graph':
    '戻り値が循環参照を持つグラフで、JSON で受け渡す現行の実行ハーネスでは結果を比較できない。代替として全ケースの run() を検証。',
  'encode-and-decode-strings':
    'encode→decode の往復を見る教材で、単一関数の戻り値を比べるハーネスに合わない。代替として全ケースの run() を検証。',
  'serialize-deserialize-tree':
    'シリアライズと復元の往復を見る教材で、単一関数の戻り値を比べるハーネスに合わない。代替として全ケースの run() を検証。\n',
  'fenwick-tree':
    '関数 API に書き直したため旧アダプタが動かない。代替として全ケースの run() を検証。',
  'segment-tree':
    'アダプタの引数・戻り値の正規化が言語間で揃っておらず未整備。代替として全ケースの run() を検証。',
  'linked-list-cycle':
    '循環リストを含む入力で、JSON に変換できない。代替として全ケースの run() を検証。',
  'reorder-list':
    'リストを in-place で並べ替える void 関数で、戻り値の比較ができない。代替として全ケースの run() を検証。',
  'copy-list-with-random-pointer':
    'random ポインタで循環する深いコピーを JSON で比較できない。代替として全ケースの run() を検証。',
  'surrounded-regions':
    '盤面を in-place で書き換える void 関数で、戻り値の比較ができない。代替として全ケースの run() を検証。',
  'set-matrix-zeroes':
    '盤面を in-place で書き換える void 関数で、戻り値の比較ができない。代替として全ケースの run() を検証。',
  'dijkstra':
    '入力が Map<string, Edge[]> で、JSON から Map を復元できない。代替として全ケースの run() を検証。',
};
