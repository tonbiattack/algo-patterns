/**
 * 実行照合用アダプタ（scripts/exec-adapters/*.mjs）を読み込む。
 *
 * プロパティ検証では、教材の表示出力を読み取る関数（expect）と入力を解釈する関数（args）を
 * ここから借用する。既存の 3 言語照合と同じ解釈を共有するため、出力書式の解釈を二重に持たない。
 * なお期待値そのものは各プロパティの独立した参照実装が作る（教材の run を期待値に使わない）。
 * custom.mjs は esbuild を引き込むため jsdom では読み込めない。custom 方式の 8 教材は
 * 各プロパティ定義が parseArgs / parseOutput を自前で持つ。
 */
import batchA1 from '../../scripts/exec-adapters/batch-a1.mjs';
import batchA2 from '../../scripts/exec-adapters/batch-a2.mjs';
import batchB2 from '../../scripts/exec-adapters/batch-b2.mjs';
import batchB3 from '../../scripts/exec-adapters/batch-b3.mjs';
import batchC2 from '../../scripts/exec-adapters/batch-c2.mjs';
import batchC3 from '../../scripts/exec-adapters/batch-c3.mjs';
import batchD1 from '../../scripts/exec-adapters/batch-d1.mjs';
import batchD2 from '../../scripts/exec-adapters/batch-d2.mjs';
import batchD3 from '../../scripts/exec-adapters/batch-d3.mjs';
import batchD4 from '../../scripts/exec-adapters/batch-d4.mjs';
import batchD5 from '../../scripts/exec-adapters/batch-d5.mjs';
import classes from '../../scripts/exec-adapters/classes.mjs';
import core from '../../scripts/exec-adapters/core.mjs';
import coreExtra from '../../scripts/exec-adapters/core-extra.mjs';
import lists from '../../scripts/exec-adapters/lists.mjs';
import trees from '../../scripts/exec-adapters/trees.mjs';
import voidAdapters from '../../scripts/exec-adapters/void.mjs';
import type { ExecAdapter } from './types';

export const EXEC_ADAPTERS: Record<string, ExecAdapter> = {
  ...core,
  ...coreExtra,
  ...batchA1,
  ...batchA2,
  ...batchB2,
  ...batchB3,
  ...batchC2,
  ...batchC3,
  ...batchD1,
  ...batchD2,
  ...batchD3,
  ...batchD4,
  ...batchD5,
  ...classes,
  ...lists,
  ...trees,
  ...voidAdapters,
};

export function getAdapter(id: string): ExecAdapter | undefined {
  return EXEC_ADAPTERS[id];
}


