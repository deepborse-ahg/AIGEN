function DataTable({ columns, rows, actions }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-sky-200 bg-white/90 shadow-soft backdrop-blur">
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full">
          <thead className="border-b border-slate-200 bg-sky-50/80">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 text-left text-xs uppercase tracking-[0.16em] text-slate-600">
                  {column.label}
                </th>
              ))}
              {actions ? <th className="px-5 py-4 text-left text-xs uppercase tracking-[0.16em] text-slate-600">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-slate-100 transition hover:bg-sky-50/60 last:border-b-0">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 text-sm text-slate-800">
                    {row[column.key]}
                  </td>
                ))}
                {actions ? (
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      {actions(row).map((action) => (
                        <button
                          key={action.label}
                          type="button"
                          onClick={action.onClick}
                          className={action.variant === "primary"
                            ? "rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-soft"
                            : "rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
