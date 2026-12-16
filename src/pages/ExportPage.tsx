import { useEffect, useState } from "react";
import type { ExportIndex } from "../lib/export-data";
import { useLocale } from "../i18n/useLocale";
import { NewTabAnchor } from "../components/NewTabLink";

/**
 * 教材データの書き出し。実際に公開している `export/` の中身を読んで見せる。
 * AI・ツールから機械的に取り込めることが目的なので、JSON の URL をそのまま載せる。
 */
export function ExportPage() {
  const { locale } = useLocale();
  const en = locale === 'en';
  const [index, setIndex] = useState<ExportIndex | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let disposed = false;
    fetch(`${import.meta.env.BASE_URL}export/index.json`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: ExportIndex) => {
        if (!disposed) setIndex(data);
      })
      .catch(() => {
        if (!disposed) setError(true);
      });
    return () => {
      disposed = true;
    };
  }, []);

  return (
    <div className="shell">
      <div className="page-head">
        <p className="page-head__index">EXPORT</p>
        <h1 className="page-head__title">{en ? 'Export lesson data' : '教材データを書き出す'}</h1>
        <p className="page-head__lead">
          {en ? 'Every lesson is published as machine-readable JSON and Markdown, generated from the lesson definitions.' : '全教材を機械可読な JSON と Markdown で公開しています。教材定義から生成しており、'}
          {en ? 'No third-party problem text or learner data is included.' : '外部サイトの問題文や学習者のデータは含みません。'}
        </p>
      </div>

      {error ? (
        <p role="alert">{en ? 'Could not load the export data. It is generated after a build.' : '書き出しデータを読み込めませんでした。ビルド後に生成されます。'}</p>
      ) : !index ? (
        <p>{en ? 'Loading…' : '読み込み中…'}</p>
      ) : (
        <>
          <p className="page-head__meta">
            {en ? 'Schema v' : 'スキーマ版 '}{index.schemaVersion}{en ? ' · ' : ' · 教材 '}{index.counts.lessons}{en ? ' lessons · execution-checked ' : ' 件 · 実行照合'}{" "}
            {index.counts.executed}{en ? ' · relations ' : ' 件 · 関係 '}{index.counts.relationEdges}{en ? '' : ' 本'}
          </p>
          <ul className="export-links">
            <li>
              <NewTabAnchor href="./export/index.json">index.json{en ? ' (index)' : '（索引）'}</NewTabAnchor>
            </li>
            <li>
              <NewTabAnchor href="./export/schema.json">schema.json{en ? ' (schema)' : '（スキーマ）'}</NewTabAnchor>
            </li>
            <li>
              <NewTabAnchor href="./export/README.md">README.md{en ? ' (how to use)' : '（使い方）'}</NewTabAnchor>
            </li>
          </ul>
          <p>
            {en ? 'Each lesson is available as ' : '個別の教材は '}<code>export/lessons/&lt;id&gt;.json</code>{en ? ' and ' : ' と '}<code>.md</code>{en ? '.' : ' で取得できます。'}
            {en ? 'For example, two-sum: ' : 'たとえば 2 数の和なら'}{" "}
            <NewTabAnchor href="./export/lessons/two-sum.json">two-sum.json</NewTabAnchor> と{" "}
            <NewTabAnchor href="./export/lessons/two-sum.md">two-sum.md</NewTabAnchor>。
          </p>
          <p>
            {en ? 'The data is MIT-licensed. When citing it, include the source (Applied Algorithms Atlas /' : 'データはこのリポジトリの MIT ライセンスです。引用するときは出典（応用アルゴリズム図鑑 /'}
            {en ? 'tonbiattack/algo-patterns).' : 'tonbiattack/algo-patterns）を添えてください。'}
          </p>

          <table className="export-table">
            <caption>{en ? `Published lessons (${index.lessons.length})` : `公開している教材（${index.lessons.length} 件）`}</caption>
            <thead>
              <tr>
                <th scope="col">{en ? 'Plate' : '図鑑番号'}</th>
                <th scope="col">{en ? 'Lesson' : '教材'}</th>
                <th scope="col">JSON</th>
                <th scope="col">Markdown</th>
              </tr>
            </thead>
            <tbody>
              {index.lessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td>{lesson.plate}</td>
                  <td>{lesson.title}</td>
                  <td>
                    <NewTabAnchor href={`./export/lessons/${lesson.id}.json`}>json</NewTabAnchor>
                  </td>
                  <td>
                    <NewTabAnchor href={`./export/lessons/${lesson.id}.md`}>md</NewTabAnchor>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <p className="page-foot-link">
        <a href="./#/lessons">{en ? 'Back to the atlas' : '図鑑へ戻る'}</a>
      </p>
    </div>
  );
}
