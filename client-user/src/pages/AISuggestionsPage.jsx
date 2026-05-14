import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

import TechnicianCard from "../components/ai/TechnicianCard";
import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import { analyzeProblem } from "../services/aiService";

function AISuggestionsPage() {
  const location = useLocation();
  const [result, setResult] = useState(location.state ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const problemFromQuery = useMemo(
    () => new URLSearchParams(location.search).get("problem"),
    [location.search]
  );

  useEffect(() => {
    let mounted = true;

    async function loadSuggestions() {
      if (location.state || !problemFromQuery?.trim()) {
        return;
      }

      setIsLoading(true);
      setErrorMessage("");

      try {
        const analysis = await analyzeProblem(problemFromQuery.trim());
        if (mounted) {
          setResult(analysis);
          setIsLoading(false);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error.response?.data?.message ?? "Unable to load AI suggestions.");
          setIsLoading(false);
        }
      }
    }

    loadSuggestions();

    return () => {
      mounted = false;
    };
  }, [location.state, problemFromQuery]);

  return (
    <AppShell>
      <section className="relative isolate px-4 py-12 sm:px-6 lg:px-8">
        <ParticleField />

        <div className="mx-auto max-w-7xl relative z-10">
          {isLoading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 text-center">
              <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Analyzing your issue</h1>
              <p className="mt-4 text-text-muted">
                Matching the best nearby technicians for your request.
              </p>
            </motion.div>
          ) : !result ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 text-center border-status-error/20 bg-status-error/5">
              <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">No AI results yet</h1>
              <p className="mt-4 text-status-error">
                {errorMessage || "Start with the AI input step before opening the suggestions page directly."}
              </p>
              <Link
                to="/ai"
                className="mt-6 glass-button inline-flex px-6 py-3 text-sm font-semibold text-text-main hover:bg-black/10 dark:bg-white/10"
              >
                Go to AI input
              </Link>
            </motion.div>
          ) : (
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.1 }
                }
              }}
            >
              <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} className="glass-panel p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
                   <div className="w-48 h-48 rounded-full bg-brand-indigo blur-3xl"></div>
                </div>
                <div className="glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-8 relative z-10">
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between border-b border-black/5 dark:border-white/5 pb-8">
                    <div className="max-w-3xl">
                      <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-brand-cyan">
                        AI Suggestions
                      </p>
                      <h1 className="mt-4 font-display text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl tracking-tight">
                        Here are the best technician matches for your issue.
                      </h1>
                      <p className="mt-4 text-base leading-relaxed text-text-muted">
                        The AI interpreted your request, mapped it to a likely service
                        category, and prioritized technicians by proximity, rating, and
                        relevant experience.
                      </p>
                    </div>

                    <Link
                      to="/ai"
                      state={{ problemText: result.problemText }}
                      className="glass-button px-6 py-3 text-sm font-semibold text-text-main whitespace-nowrap"
                    >
                      Refine Problem
                    </Link>
                  </div>

                  <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                    <div className="space-y-6">
                      <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                           {result.provider === "gemini" ? (
                             <span className="text-4xl">✨</span>
                           ) : (
                             <span className="text-4xl">🔍</span>
                           )}
                        </div>
                        <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle flex items-center gap-2">
                          AI Summary
                          {result.confidence === "high" && <span className="px-2 py-0.5 rounded-full bg-brand-cyan/20 text-brand-cyan text-[8px]">High Confidence</span>}
                        </p>
                        <p className="mt-3 text-base font-semibold leading-relaxed text-gray-900 dark:text-white">{result.problemSummary}</p>
                        <p className="mt-2 text-sm leading-relaxed text-text-muted italic">&quot;{result.problemText}&quot;</p>
                      </div>

                      {result.keywords && result.keywords.length > 0 && (
                        <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-6">
                          <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle mb-3">Detected Keywords</p>
                          <div className="flex flex-wrap gap-2">
                            {result.keywords.map((kw, i) => (
                              <span key={i} className="px-3 py-1 rounded-full border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs text-text-main">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Detected category</p>
                        <p className="mt-2 text-xl font-bold tracking-tight text-brand-cyan">{result.category}</p>
                      </div>
                      
                      {result.urgency && (
                        <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                          <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Assessed Urgency</p>
                          <p className={`mt-2 text-xl font-bold tracking-tight ${result.urgency.toLowerCase() === 'high' || result.urgency.toLowerCase() === 'emergency' ? 'text-status-error' : 'text-status-warning'}`}>
                            {result.urgency}
                          </p>
                        </div>
                      )}

                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Estimated range</p>
                        <p className="mt-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white">{result.priceRange}</p>
                      </div>

                      {result.requiredSkills && result.requiredSkills.length > 0 && (
                        <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                          <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Required Skills</p>
                          <p className="mt-2 text-sm font-medium tracking-tight text-gray-900 dark:text-white">
                            {result.requiredSkills.join(" • ")}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="mt-8 space-y-6">
                {result.technicians.map((technician, index) => (
                  <TechnicianCard key={technician.id} technician={technician} index={index} />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </AppShell>
  );
}

export default AISuggestionsPage;
