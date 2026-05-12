import { Link } from "react-router-dom";
import { motion } from "framer-motion";

function TechnicianProfileCard({ technician, problemText, reviews = [] }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
         <div className="w-64 h-64 rounded-full bg-brand-cyan blur-3xl"></div>
      </div>

      <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-8 z-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${technician.accent} text-xl font-bold text-gray-900 dark:text-white shadow-glow`}
            >
              {technician.initials}
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">
                Technician Profile
              </p>
              <h1 className="mt-2 font-display text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl tracking-tight">
                {technician.name}
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-text-muted">
                {technician.specialty}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-status-success/30 bg-status-success/10 px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-status-success">
              Availability
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{technician.availability}</p>
            <p className="text-xs text-status-success/80 mt-0.5">{technician.liveStatus}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-5 transition hover:bg-white/[0.04]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Rating</p>
            <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{technician.rating}</p>
          </div>
          <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-5 transition hover:bg-white/[0.04]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Experience</p>
            <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{technician.experience}</p>
          </div>
          <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-5 transition hover:bg-white/[0.04]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Distance</p>
            <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{technician.distance}</p>
          </div>
          <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-5 transition hover:bg-white/[0.04]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Price</p>
            <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{technician.priceRange}</p>
            <p className="mt-1 text-sm text-text-muted">{technician.basePrice}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-6 transition hover:bg-white/[0.04]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">About</p>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">{technician.description}</p>
          </div>

          <div className="grid gap-4">
            <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-6 transition hover:bg-white/[0.04]">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Performance</p>
              <p className="mt-3 text-lg font-semibold text-gray-900 dark:text-white">{technician.completedJobs}</p>
              <p className="mt-1 text-sm text-text-muted">{technician.responseTime}</p>
              <p className="mt-1 text-sm text-text-muted">{technician.matchScore} AI match</p>
            </div>

            <Link
              to={`/booking/${technician.id}`}
              state={{ technicianName: technician.name, problemText, technician }}
              className="glass-button w-full px-8 py-4 text-sm font-semibold text-text-main shadow-glow flex items-center justify-center"
            >
              Book Now
            </Link>
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-6 transition hover:bg-white/[0.04]">
          <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle mb-4">Recent Reviews</p>
          <div className="space-y-3">
            {reviews.length ? (
              reviews.slice(0, 4).map((review) => (
                <div key={review.id} className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.01] p-4 hover:bg-white/[0.02] transition">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{`Rating: ${review.rating}/5`}</p>
                  <p className="mt-1 text-sm text-text-muted">{review.comment || "No written comment."}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-text-muted">No reviews yet.</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default TechnicianProfileCard;
