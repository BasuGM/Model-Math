import type { ReactNode } from "react";

type Axis = { label: string; control?: ReactNode };

export function MatrixGrid({
  title, rows, columns, activeRow, activeColumn, renderCell,
}: {
  title: string;
  rows: readonly Axis[];
  columns: readonly Axis[];
  activeRow?: number;
  activeColumn?: number;
  renderCell: (row: number, column: number) => ReactNode;
}) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label={`${title} table`}>
      <table className="matrix">
        <caption>{title}</caption>
        <thead>
          <tr>
            <td />
            {columns.map(({ label, control }, column) => (
              <th scope="col" className={activeColumn === column ? "matrix-highlight" : undefined} key={label}>
                {control ?? label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, control }, row) => (
            <tr key={label}>
              <th scope="row" className={activeRow === row ? "matrix-highlight" : undefined}>{control ?? label}</th>
              {columns.map(({ label: columnLabel }, column) => (
                <td key={columnLabel} className={activeRow === row || activeColumn === column ? "matrix-highlight" : undefined}>
                  {renderCell(row, column)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
