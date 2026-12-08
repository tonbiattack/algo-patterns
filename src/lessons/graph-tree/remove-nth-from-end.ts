import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { formatNumberList, InputError, parseNumberList } from '../../engine/parse';

interface Input {
  values: number[];
  n: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「数列 | n」の形式です（例: 1,2,3,4,5 | 2）。');
  }
  const values = parseNumberList(parts[0], { min: 1, max: 10, name: '数列' });
  if (!/^\d+$/.test(parts[1])) throw new InputError('n は正の整数で入力してください。');
  const n = Number(parts[1]);
  if (n < 1 || n > values.length) {
    throw new InputError(`n は 1 以上 ${values.length} 以下にしてください（現在 ${n}）。`);
  }
  return { values, n };
}

function run(raw: string) {
  const { values, n } = parse(raw);
  const t = new TraceBuilder();
  const nodes = values.slice();
  const m = nodes.length;
  // sentinel at index -1 conceptually; we use indices 0..m-1 and track fast/slow as indices (or m for null)
  let fast = 0; // index in array (or m means past end)
  let slow = 0;

  const frame = (f: number, s: number, removed: number | null, noteArr?: number[]) => {
    const view = (noteArr ?? nodes).slice();
    const pointers = [] as ReturnType<typeof ptr>[];
    if (f >= 0 && f < view.length) pointers.push(ptr(f, 'fast', 'compare'));
    if (s >= 0 && s < view.length && s !== f) pointers.push(ptr(s, 'slow', 'active'));
    if (s >= 0 && s < view.length && s === f) pointers.push(ptr(s, 'slow/fast', 'active'));
    const marks = removed !== null && removed >= 0 && removed < view.length
      ? [{ index: removed, tone: 'warn' as const }]
      : [];
    return {
      arrays: [
        arr(view, {
          label: 'リスト（配列で表現）',
          pointers,
          marks,
        }),
      ],
    };
  };

  t.push(4, `fast と slow を先頭に置く。末尾から ${n} 番目を消すため、まず fast を ${n} 進める。`, frame(fast, slow, null), {
    vars: vars(['n', n, 'active'], ['fast', 0], ['slow', 0]),
  });

  for (let i = 0; i < n; i++) {
    fast += 1;
    const fLabel = fast < m ? String(fast) : 'null';
    t.push(8, `fast を ${i + 1} 歩進める（${i + 1}/${n}）。fast=${fLabel}。`, frame(fast < m ? fast : m - 1, slow, null), {
      vars: vars(['step', i + 1], ['fast', fLabel, 'compare'], ['slow', slow]),
      detail: fast >= m ? 'fast が末尾の先（null）に到達した。' : undefined,
    });
  }

  if (fast >= m) {
    // remove head
    const removedVal = nodes[0];
    t.push(13, `fast がすでに null。間隔が n なので先頭（${removedVal}）が削除対象。`, frame(m - 1, 0, 0), {
      vars: vars(['削除', removedVal, 'warn']),
    });
    const out = nodes.slice(1);
    t.push(13, `先頭を取り除いた結果: [${formatNumberList(out)}]。`, {
      arrays: [arr(out, { label: '結果' })],
    }, {
      vars: vars(['答え', formatNumberList(out), 'done']),
    });
    return t.done(formatNumberList(out));
  }

  t.push(10, 'fast と slow を同時に進める。fast が末尾の先に着いたとき、slow の次が削除対象。', frame(fast, slow, null), {
    vars: vars(['fast', fast, 'compare'], ['slow', slow, 'active']),
  });

  while (fast < m - 1) {
    fast += 1;
    slow += 1;
    const fLabel = fast < m ? String(fast) : 'null';
    t.push(15, `fast=${fLabel}, slow=${slow} に進める。まだ fast は末尾ではない。`, frame(fast, slow, null), {
      vars: vars(['fast', fLabel, 'compare'], ['slow', slow, 'active']),
    });
  }

  const removeIdx = slow + 1;
  const removedVal = nodes[removeIdx];
  t.push(19, `fast が末尾に到達。slow の次 (index ${removeIdx}, 値 ${removedVal}) が末尾から ${n} 番目。`, frame(fast, slow, removeIdx), {
    vars: vars(['slow', slow, 'active'], ['削除index', removeIdx, 'warn'], ['削除値', removedVal, 'warn']),
  });

  const out = nodes.slice(0, removeIdx).concat(nodes.slice(removeIdx + 1));
  t.push(20, `slow.next を slow.next.next につなぎ替えて削除。結果: [${formatNumberList(out)}]。`, {
    arrays: [arr(out, { label: '結果' })],
  }, {
    vars: vars(['答え', formatNumberList(out), 'done']),
  });

  return t.done(formatNumberList(out));
}

const CODE_TS = `function removeNthFromEnd(nums: number[], n: number): number[] {
  // ダミーを付けると先頭削除も同じ処理になる
  const list = nums.slice();
  let fast = 0;
  let slow = 0;

  // fast を n だけ先に進める
  for (let i = 0; i < n; i++) {
    fast++;
  }

  // 先頭を消す場合
  if (fast >= list.length) {
    return list.slice(1);
  }

  // fast が末尾に着くまで同時に進める
  while (fast < list.length - 1) {
    fast++;
    slow++;
  }

  // slow.next が削除対象
  const removeIndex = slow + 1;
  list.splice(removeIndex, 1);
  return list;
}`;

const CODE_PY = `def remove_nth_from_end(nums: list[int], n: int) -> list[int]:
    # ダミーを付けると先頭削除も同じ処理になる
    lst = list(nums)
    fast = 0
    slow = 0

    # fast を n だけ先に進める
    for _ in range(n):
        fast += 1

    # 先頭を消す場合
    if fast >= len(lst):
        return lst[1:]

    # fast が末尾に着くまで同時に進める
    while fast < len(lst) - 1:
        fast += 1
        slow += 1

    # slow.next が削除対象
    remove_index = slow + 1
    del lst[remove_index]
    return lst`;

const CODE_GO = `func removeNthFromEnd(nums []int, n int) []int {
	// コピーして扱う
	list := append([]int{}, nums...)
	fast := 0
	slow := 0

	// fast を n だけ先に進める
	for i := 0; i < n; i++ {
		fast++
	}

	// 先頭を消す場合
	if fast >= len(list) {
		return list[1:]
	}

	// fast が末尾に着くまで同時に進める
	for fast < len(list)-1 {
		fast++
		slow++
	}

	// slow.next が削除対象
	removeIndex := slow + 1
	out := append([]int{}, list[:removeIndex]...)
	out = append(out, list[removeIndex+1:]...)
	return out
}`;

export const removeNthFromEnd: Lesson = {
  id: 'remove-nth-node-from-end-of-list',
  plate: 123,
  title: 'Remove Nth Node From End of List',
  pattern: '2ポインタの間隔',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'fast を n 先に進め、fast と slow を同時に動かすと、fast が末尾に着いたとき slow の次が削除対象になる。',
  tags: ['linked-list', 'two-pointers'],
  problem:
    '連結リスト（ここでは配列で表現）の末尾から n 番目の要素を削除した結果を返せ。\n\n一度の走査で解くことを目指す。fast を n 個先に進めてから slow と同時に進めると、fast が末尾に着いたとき slow の次が削除対象になる。',
  inputSpec:
    '「数列 | n」の形式。数列はカンマ/空白区切り、n は末尾から数えた削除位置（1 始まり）。例: 1,2,3,4,5 | 2',
  outputSpec: '削除後の数列をカンマ区切りで返す。空なら空文字。',
  constraints: ['要素数は 1〜10', 'n は 1 以上 要素数 以下', '値は整数'],
  applicability: [
    '末尾から k 番目のような「後ろ基準」の位置を 1 回の走査で知りたい。',
    '2 つのポインタの間隔を固定して同時に動かせる問題。',
  ],
  counterexamples: [
    'ランダムアクセスが必要なだけなら配列の添字計算で十分。',
    '削除位置が先頭から分かっているなら間隔テクニックは不要。',
  ],
  insight:
    'fast を n だけ先に進めると fast と slow の間隔が常に n になる。fast が末尾の先（null）に到達した瞬間、slow は「末尾から n+1 番目」を指す。つまり slow.next が削除対象。先頭削除も fast が最初から null になるケースとして同じ枠組みで扱える。',
  pitfalls: [
    '先頭を削除するケース（n == 長さ）を特別扱いし忘れる。',
    'fast を n 進める回数が off-by-one になりやすい。',
    '「末尾から 1 番目」は最後の要素であることを取り違えない。',
  ],
  complexity: { time: 'O(N)', space: 'O(1)', note: 'N は要素数。ポインタは 2 本だけ。' },
  bruteForce: {
    name: '長さを数えてから 2 回走査',
    time: 'O(N)',
    space: 'O(1)',
    description: '1 回目で長さ L を数え、2 回目で L-n 番目へ進む。計算量は同じだが 2 パスになる。',
  },
  defaultInput: '1,2,3,4,5 | 2',
  presets: [
    { label: '基本', input: '1,2,3,4,5 | 2' },
    { label: '先頭を削除', input: '1,2,3 | 3' },
    { label: '末尾を削除', input: '10,20,30,40 | 1' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1,2,3,4,5 | 2', expect: '1, 2, 3, 5' },
    { label: '先頭削除', input: '1,2,3 | 3', expect: '2, 3' },
    { label: '末尾削除', input: '10,20,30,40 | 1', expect: '10, 20, 30' },
    { label: '1要素', input: '7 | 1', expect: '' },
  ],
  related: ['iterative-dfs'],
};
