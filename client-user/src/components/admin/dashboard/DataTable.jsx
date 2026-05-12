import { motion } from "framer-motion";

function DataTable({ columns, rows, actions }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass-panel overflow-hidden"
    >
      <div className="overflow-x-auto rounded-xl border border-black/5 dark:border-white/[0.05] bg-surface/40">
        <table className="min-w-full">
          <thead className="border-b border-black/10 dark:border-white/10 bg-brand-indigo/5">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 text-left text-xs uppercase tracking-[0.2em] font-medium text-text-subtle">
                  {column.label}
                </th>
              ))}
              {actions ? <th className="px-5 py-4 text-left text-xs uppercase tracking-[0.2em] font-medium text-text-subtle">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <motion.tr 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                key={row.id} 
                className="border-b border-black/5 dark:border-white/[0.05] transition-colors hover:bg-black/5 dark:bg-white/5 last:border-b-0"
              >
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 text-sm font-medium text-text-muted">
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
                            ? "glass-button bg-brand-indigo/20 border-brand-indigo/30 hover:bg-brand-indigo/40 px-4 py-2 text-xs font-semibold text-brand-cyan shadow-glow"
                            : "glass-button px-4 py-2 text-xs font-semibold text-text-muted"}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </td>
                ) : null}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

export default DataTable;
