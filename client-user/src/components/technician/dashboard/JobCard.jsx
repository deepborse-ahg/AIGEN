import { motion } from "framer-motion";

const nextStatuses = ["accepted", "on_the_way", "arrived", "in_progress", "completed"];
const statusButtonLabel = {
  accepted: "Accept",
  on_the_way: "On The Way",
  arrived: "Arrived",
  in_progress: "Start Work",
  completed: "Complete Booking"
};
const allowedTransitions = {
  negotiating: ["accepted"],
  accepted: ["on_the_way"],
  on_the_way: ["arrived"],
  arrived: ["in_progress"],
  in_progress: ["completed"]
};

function formatStatus(status) {
  return status.replaceAll("_", " ");
}

function JobCard({ job, onUpdateStatus }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-5 overflow-hidden relative"
    >
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
         <div className="w-32 h-32 rounded-full bg-brand-cyan blur-3xl"></div>
      </div>
      <div className="rounded-xl border border-black/5 dark:border-white/[0.05] bg-surface/80 dark:bg-surface/50 p-5 relative z-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-sky">Active job</p>
            <h3 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{job.customerName}</h3>
            <p className="mt-2 text-sm text-text-subtle">{job.address}</p>
          </div>
          <div className="rounded-xl border border-status-success/20 bg-status-success/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-status-success shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            {formatStatus(job.status)}
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-text-muted">{job.problem}</p>
        <p className="mt-4 text-sm font-semibold text-gray-900 dark:text-white bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-lg px-3 py-1.5 inline-block">{job.price}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {nextStatuses.map((status) => {
            const isEnabled = allowedTransitions[job.status]?.includes(status);
            return (
            <button
              key={status}
              type="button"
              disabled={!isEnabled}
              onClick={() => onUpdateStatus(job.id, status)}
              className={`relative overflow-hidden rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${
                job.status === status
                  ? "bg-brand-indigo/20 text-brand-cyan border border-brand-indigo/30 shadow-glow"
                  : "border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-text-muted hover:bg-black/10 dark:bg-white/10 hover:text-gray-900 dark:text-white"
              }`}
            >
              {statusButtonLabel[status] ?? formatStatus(status)}
            </button>
          );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export default JobCard;
