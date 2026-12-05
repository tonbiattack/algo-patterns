import type { TableLayer } from '../../engine/types';

/** DP 表・探索テーブル。セルのマークと、遷移元へのリンクを表示する。 */
export function TableView({ layer }: { layer: TableLayer }) {
  const { rows, rowLabels, colLabels, marks, links } = layer;

  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">行</span>
            </th>
            {colLabels?.map((label, index) => (
              <th key={index} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              <th scope="row">{rowLabels?.[rowIndex] ?? ''}</th>
              {row.map((value, colIndex) => {
                const mark = marks?.find(
                  (item) => item.row === rowIndex && item.col === colIndex,
                );
                const from = links?.find(
                  (link) => link.fromRow === rowIndex && link.fromCol === colIndex,
                );
                const to = links?.find(
                  (link) => link.toRow === rowIndex && link.toCol === colIndex,
                );
                return (
                  <td
                    key={colIndex}
                    data-tone={mark?.tone}
                    data-link={from ? 'from' : to ? 'to' : undefined}
                    title={from ? `← (${from.toRow}, ${from.toCol}) から` : undefined}
                  >
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
