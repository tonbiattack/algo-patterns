import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BENCHMARKS, BENCHMARK_BY_ID } from '../data/benchmark'
import { measurePair, type PairMeasurement } from '../lib/benchmark-run'

const formatOps = (value: number) => value.toLocaleString('ja-JP')

const formatMs = (value: number | null) =>
  value === null ? '—' : value < 0.1 ? '<0.1 ms' : `${value.toFixed(2)} ms`

const ratio = (a: number, b: number) => {
  if (a === 0 || b === 0) return null
  // 操作が少ない側を名指しする。A が少なければ「A が b/a 倍少ない」。
  return a <= b ? { times: b / a, side: 'A' } : { times: a / b, side: 'B' }
}

export function BenchmarkPage() {
  const [pairId, setPairId] = useState(BENCHMARKS[0].id)
  const [size, setSize] = useState(BENCHMARKS[0].defaultSize)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<PairMeasurement | null>(null)
  const stopRef = useRef(false)

  const pair = BENCHMARK_BY_ID.get(pairId) ?? BENCHMARKS[0]


  useEffect(() => {
    return () => {
      stopRef.current = true
    }
  }, [])

  const run = async () => {
    stopRef.current = false
    setRunning(true)
    setResult(null)
    try {
      const measured = await measurePair(pair, size, { shouldStop: () => stopRef.current })
      setResult(measured)
    } finally {
      setRunning(false)
    }
  }

  const stop = () => {
    stopRef.current = true
  }

  const compare = result ? ratio(result.a.ops, result.b.ops) : null

  return (
    <div className="shell">
      <header className="page-head">
        <h1>操作回数と実測時間</h1>
        <p className="page-head__lead">
          同じ入力に対して、2 つの解が何回作業するかを数え、ブラウザでの実行時間も測る。回数は
          環境に依らないが、時間は端末とブラウザに依存する。速さの優劣と計算量の優劣は分けて読む。
        </p>
        <p className="page-head__meta">
          {BENCHMARKS.length} 組 · ウォームアップ {1} 回 + 計測 5 回の中央値 · 入力は seed 固定
        </p>
      </header>

      <section className="section" aria-labelledby="bench-setup">
        <h2 className="section__title" id="bench-setup">
          条件
        </h2>
        <div className="bench-controls">
          <label>
            比べる組
            <select
              value={pairId}
              onChange={(event) => {
                const next = BENCHMARK_BY_ID.get(event.target.value)
                if (!next) return
                setPairId(next.id)
                setSize(next.defaultSize)
                setResult(null)
              }}
            >
              {BENCHMARKS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            入力の大きさ
            <select
              value={size}
              onChange={(event) => {
                setSize(Number(event.target.value))
                setResult(null)
              }}
            >
              {pair.sizes.map((value) => (
                <option key={value} value={value}>
                  {formatOps(value)}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn" onClick={run} disabled={running}>
            {running ? '計測中…' : '計測する'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={stop} disabled={!running}>
            中断
          </button>
        </div>
        <p className="bench-note">{pair.summary}</p>
      </section>

      {result ? (
        <section className="section" aria-labelledby="bench-result">
          <h2 className="section__title" id="bench-result">
            結果 — {pair.title}
          </h2>
          <table className="bench-table">
            <caption>
              入力 {formatOps(result.size)} · 計測 {result.runs} 回（ウォームアップ {result.warmup} 回は除く）·{' '}
              {result.aborted ? '中断あり' : '最後まで計測'}
            </caption>
            <thead>
              <tr>
                <th scope="col">解</th>
                <th scope="col">操作回数</th>
                <th scope="col">実測の中央値</th>
                <th scope="col">戻り値</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">A（素直な解）</th>
                <td className="bench-ops">{formatOps(result.a.ops)} 回</td>
                <td>{formatMs(result.a.ms)}</td>
                <td className="bench-value">{result.a.result}</td>
              </tr>
              <tr>
                <th scope="row">B（工夫した解）</th>
                <td className="bench-ops">{formatOps(result.b.ops)} 回</td>
                <td>{formatMs(result.b.ms)}</td>
                <td className="bench-value">{result.b.result}</td>
              </tr>
            </tbody>
          </table>
          <p className="bench-verdict">
            {compare
              ? `操作回数は ${compare.side} が ${compare.times.toFixed(1)} 倍少ない。時間の差はこの端末での実測で、理論計算量そのものではない。`
              : '操作回数が 0 のため比を出せない。'}
            {result.heavy ? ' 1 回の計測が長かったため、時間は参考値として読む。' : ''}
          </p>
          <p className="bench-note">
            実行環境: このブラウザ（{typeof navigator !== 'undefined' ? navigator.hardwareConcurrency ?? '—' : '—'}{' '}
            コア）。時間は OS・ブラウザ・並行して動く他のタブで変わる。
          </p>
        </section>
      ) : (
        <p className="bench-note">「計測する」を押すと、この端末で 2 つの解を交互に実行して中央値を出します。</p>
      )}

      <section className="section section--prose" aria-labelledby="bench-caveat">
        <h2 className="section__title" id="bench-caveat">
          読むときの注意
        </h2>
        <ul className="prose-list">
          <li>操作回数はコードが決めるので、端末が変わっても同じ値になる（seed 固定）。</li>
          <li>実測時間は JIT・キャッシュ・他のタブの影響を受ける。5 回の中央値でも 2 倍程度は平気で揺れる。</li>
          <li>時間が短いから計算量が小さいとは限らない。O(n²) が n=500 では速いこともある。</li>
          <li>重い入力は選択肢の上限で止めている。計測中は「中断」で止められる。</li>
        </ul>
        <p>
          <Link to="/compare">解き方を並べる一覧へ</Link> · <Link to="/complexity">計算量の見方へ</Link>
        </p>
      </section>
    </div>
  )
}

export default BenchmarkPage



