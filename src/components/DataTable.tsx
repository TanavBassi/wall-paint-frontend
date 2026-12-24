import type { ReactNode } from 'react';
import { Glass } from './Glass';

export interface Column<T> {
  title: string;
  cell: (row: T) => ReactNode;
}

/** A table on glass. On a narrow screen it scrolls sideways by itself. */
export function DataTable<T extends { id: string }>({
  label,
  rows,
  columns,
}: {
  label: string;
  rows: T[];
  columns: Column<T>[];
}) {
  return (
    <Glass className="overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="text-muted border-line border-b">
            {columns.map(({ title }) => (
              <th key={title} className="px-4 py-3 font-medium">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-line/70 border-b last:border-0">
              {columns.map(({ title, cell }) => (
                <td key={title} className="px-4 py-3">
                  {cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Glass>
  );
}
