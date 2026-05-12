import { motion } from "framer-motion";
import { useRealtime } from "../../../context/technician/RealtimeContext";
import ThemeToggle from "../../ui/ThemeToggle";

function Topbar({ title, subtitle }) {
  const { liveStatus, counters } = useRealtime();
  
  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
      className="glass-panel p-4 sticky top-4 z-40"
    >
      <div className="rounded-xl border border-black/5 dark:border-black/5 dark:border-white/[0.05] bg-surface/80 dark:bg-surface/80 dark:bg-surface/50 p-5 shadow-inner flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Technician Hub</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-text-main dark:text-gray-900 dark:text-white">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">{subtitle}</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-status-success/30 bg-status-success/10 px-4 py-2 text-sm font-semibold text-status-success flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-status-success"></span>
            </span>
            {`Status: ${liveStatus} | Completed: ${counters.completedJobs}`}
          </div>
          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
}

export default Topbar;
