import { motion } from "framer-motion";

function RequestCard({ request, onDecision }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-5 overflow-hidden relative"
    >
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
         <div className="w-32 h-32 rounded-full bg-brand-purple blur-3xl"></div>
      </div>
      <div className="rounded-xl border border-black/5 dark:border-white/[0.05] bg-surface/80 dark:bg-surface/50 p-5 relative z-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-purple">Incoming Request</p>
            <h3 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{request.customerName}</h3>
            <p className="mt-1 text-sm text-text-subtle">{request.address}</p>
          </div>
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 px-4 py-2 text-xs font-semibold text-text-main flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse"></span>
            {request.preferredTime}
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-text-muted">{request.problem}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-lg border border-black/5 dark:border-white/[0.05] bg-white/[0.02] px-3 py-1.5 text-xs text-text-subtle">Budget <span className="text-gray-900 dark:text-white font-medium">{request.budget}</span></span>
          <span className="rounded-lg border border-black/5 dark:border-white/[0.05] bg-white/[0.02] px-3 py-1.5 text-xs text-text-subtle">Booking <span className="text-gray-900 dark:text-white font-medium">{request.bookingId}</span></span>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onDecision(request.id, "accept")}
            className="glass-button flex-1 bg-brand-indigo/20 border-brand-indigo/30 hover:bg-brand-indigo/40 px-5 py-3 text-xs font-bold tracking-wider text-brand-cyan shadow-glow"
          >
            ACCEPT
          </button>
          <button
            type="button"
            onClick={() => onDecision(request.id, "reject")}
            className="glass-button flex-1 px-5 py-3 text-xs font-bold tracking-wider text-text-muted hover:text-gray-900 dark:text-white"
          >
            REJECT
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default RequestCard;
