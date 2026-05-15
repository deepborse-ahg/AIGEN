import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

function TechnicianCard({ technician, index }) {
  const location = useLocation();

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="glass-panel group relative overflow-hidden p-6"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-brand-indigo/5 to-brand-cyan/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></div>
      <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 z-10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-indigo/20 border border-brand-indigo/30 text-lg font-display font-bold text-brand-cyan shadow-glow">
              {technician.initials}
            </div>
            <div>
              <h3 className="text-xl font-display font-bold tracking-tight text-gray-900 dark:text-white">{technician.name}</h3>
              <p className="mt-1 text-sm text-text-subtle">{technician.specialty}</p>
            </div>
          </div>

          <div className="flex gap-2">
            {technician.aiConfidence && (
              <div className={`rounded-xl border px-3 py-2 text-right ${technician.aiConfidence === 'High' ? 'border-brand-cyan/30 bg-brand-cyan/10 shadow-[0_0_15px_rgba(6,182,212,0.1)]' : 'border-status-warning/30 bg-status-warning/10'}`}>
                <p className={`text-[10px] uppercase tracking-[0.2em] font-medium ${technician.aiConfidence === 'High' ? 'text-brand-cyan' : 'text-status-warning'}`}>AI Confidence</p>
                <p className={`mt-1 text-sm font-bold ${technician.aiConfidence === 'High' ? 'text-brand-cyan' : 'text-status-warning'}`}>{technician.aiConfidence}</p>
              </div>
            )}
            <div className="rounded-xl border border-status-success/30 bg-status-success/10 px-4 py-2 text-right shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-status-success">Match</p>
              <p className="mt-1 text-sm font-bold text-status-success">{technician.matchScore}%</p>
            </div>
          </div>
        </div>

        {technician.matchedSkills && technician.matchedSkills.length > 0 && (
          <div className="mt-5">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle mb-2">Relevant Skills for Your Issue</p>
            <div className="flex flex-wrap gap-2">
              {technician.matchedSkills.map((skill, i) => (
                <span key={i} className="inline-flex items-center rounded-full bg-status-success/10 px-2.5 py-1 text-xs font-medium text-status-success ring-1 ring-inset ring-status-success/20">
                  <svg className="mr-1.5 h-2 w-2 text-status-success" fill="currentColor" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3" /></svg>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Rating</p>
            <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{technician.rating}</p>
          </div>
          <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Experience</p>
            <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{technician.experience} yrs</p>
          </div>
          <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Distance</p>
            <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{technician.distance} km</p>
          </div>
          <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Price Range</p>
            <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{technician.priceRange}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-5 border-t border-black/5 dark:border-white/5">
          <p className="max-w-2xl text-sm leading-relaxed text-text-muted">{technician.summary}</p>

          <Link
            to={`/technician/${technician.id}`}
            state={{ problemText: location.state?.problemText, technician }}
            className="glass-button whitespace-nowrap px-6 py-3 text-sm font-semibold text-text-main hover:bg-black/10 dark:bg-white/10"
          >
            View Profile
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default TechnicianCard;
