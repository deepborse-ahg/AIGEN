import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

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

        <div className="mx-auto max-w-7xl">
          {isLoading ? (
            <div className="rounded-[32px] border border-white/10 bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <h1 className="font-display text-3xl font-bold text-white">Analyzing your issue</h1>
              <p className="mt-4 text-slate-300">
                Matching the best nearby technicians for your request.
              </p>
            </div>
          ) : !result ? (
            <div className="rounded-[32px] border border-white/10 bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <h1 className="font-display text-3xl font-bold text-white">No AI results yet</h1>
              <p className="mt-4 text-slate-300">
                {errorMessage || "Start with the AI input step before opening the suggestions page directly."}
              </p>
              <Link
                to="/ai"
                className="mt-6 inline-flex rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-glow"
              >
                Go to AI input
              </Link>
            </div>
          ) : (
            <>
              <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6 sm:p-8">
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="max-w-3xl">
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-blue">
                        AI Suggestions
                      </p>
                      <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">
                        Here are the best technician matches for your issue.
                      </h1>
                      <p className="mt-4 text-base leading-8 text-slate-300">
                        The AI interpreted your request, mapped it to a likely service
                        category, and prioritized technicians by proximity, rating, and
                        relevant experience.
                      </p>
                    </div>

                    <Link
                      to="/ai"
                      state={{ problemText: result.problemText }}
                      className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.03] hover:bg-white/10"
                    >
                      Refine Problem
                    </Link>
                  </div>

                  <div className="mt-8 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
                      <p className="text-sm text-slate-400">Problem analyzed</p>
                      <p className="mt-3 text-base leading-8 text-white">{result.problemText}</p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
                      <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
                        <p className="text-sm text-slate-400">Detected category</p>
                        <p className="mt-2 text-xl font-semibold text-white">{result.category}</p>
                      </div>
                      <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
                        <p className="text-sm text-slate-400">Estimated range</p>
                        <p className="mt-2 text-xl font-semibold text-white">{result.priceRange}</p>
                      </div>
                      <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
                        <p className="text-sm text-slate-400">Recommended pros</p>
                        <p className="mt-2 text-xl font-semibold text-white">
                          {result.technicians.length} nearby matches
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-5">
                {result.technicians.map((technician, index) => (
                  <TechnicianCard key={technician.id} technician={technician} index={index} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </AppShell>
  );
}

export default AISuggestionsPage;
