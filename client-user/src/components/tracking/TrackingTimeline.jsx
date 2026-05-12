import { motion } from "framer-motion";

const trackingSteps = [
  "pending",
  "negotiating",
  "accepted",
  "on_the_way",
  "arrived",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
  "disputed"
];

function formatStatus(status) {
  return status.replaceAll("_", " ");
}

function TrackingTimeline({ timeline, currentStatus }) {
  const currentIndex = trackingSteps.indexOf(currentStatus);

  return (
    <div className="space-y-6">
      {timeline.map((item, index) => {
        const stepIndex = trackingSteps.indexOf(item.status);
        const isComplete = stepIndex !== -1 && currentIndex !== -1 && stepIndex <= currentIndex;
        const isCurrent = item.status === currentStatus;

        return (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            key={item.status} 
            className="relative flex gap-4"
          >
            <div className="relative flex flex-col items-center">
              <div
                className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border text-sm font-bold tracking-wider transition-all duration-300 ${
                  isCurrent
                    ? "border-brand-cyan/40 bg-brand-indigo/30 text-brand-cyan shadow-glow"
                    : isComplete
                      ? "border-status-success/30 bg-status-success/10 text-status-success"
                      : "border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-text-subtle"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </div>
              {index < timeline.length - 1 ? (
                <div
                  className={`mt-2 h-full min-h-[3rem] w-px ${
                    isComplete ? "bg-gradient-to-b from-brand-indigo to-brand-cyan" : "bg-black/10 dark:bg-white/10"
                  }`}
                />
              ) : null}
            </div>

            <div
              className={`flex-1 rounded-2xl border p-5 mb-4 transition-all duration-300 ${
                isCurrent
                  ? "border-brand-indigo/30 bg-brand-indigo/10 shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                  : isComplete
                    ? "border-status-success/20 bg-status-success/5"
                    : "border-black/5 dark:border-white/5 bg-white/[0.02]"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">
                    {formatStatus(item.status)}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{item.label}</h3>
                </div>
                <span
                  className={`inline-flex w-fit rounded-lg px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] font-bold ${
                    isCurrent
                      ? "bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30"
                      : isComplete
                        ? "bg-status-success/20 text-status-success border border-status-success/30"
                        : "bg-black/10 dark:bg-white/10 text-text-subtle border border-black/10 dark:border-white/10"
                  }`}
                >
                  {isCurrent ? "Current" : isComplete ? "Completed" : "Upcoming"}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-text-muted">{item.description}</p>
              <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.2em] text-text-subtle">
                {item.timestamp ? new Date(item.timestamp).toLocaleString() : "Waiting for update"}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default TrackingTimeline;
