/**
 * Minimal read-only table for admin lists.
 * @param {{ columns: { key: string, label: string, render: (row) => any }[], rows: any[] }} props
 */
export function AdminTable({ columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-sm border border-ink-700">
      <table className="w-full text-left text-sm">
        <thead className="bg-ink-900 text-xs tracking-wider text-muted uppercase">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium whitespace-nowrap">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-700">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-ink-900/60">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 align-top">
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
