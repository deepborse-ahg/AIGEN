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
                    <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-6">
                      <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Problem analyzed</p>
                      <p className="mt-3 text-base leading-relaxed text-gray-900 dark:text-white">{result.problemText}</p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Detected category</p>
                        <p className="mt-2 text-xl font-bold tracking-tight text-brand-cyan">{result.category}</p>
                      </div>
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Estimated range</p>
                        <p className="mt-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white">{result.priceRange}</p>
                      </div>
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Recommended pros</p>
                        <p className="mt-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                          {result.technicians.length} nearby matches
                        </p>
                      </div>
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
