import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import ProblemInput from "../components/ai/ProblemInput";
import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import { analyzeProblem } from "../services/aiService";

const defaultProblem =
  "My kitchen sink is leaking underneath, the water pressure feels low, and the cabinet floor gets wet every time I use it.";

function AIInputPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [problem, setProblem] = useState(location.state?.problemText ?? defaultProblem);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async () => {
    if (isLoading) {
      return;
    }

    if (!problem.trim()) {
      setErrorMessage("Please describe the home issue before starting AI analysis.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const analysis = await analyzeProblem(problem.trim());
      navigate(`/ai/results?problem=${encodeURIComponent(problem.trim())}`, { state: analysis });
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "AI analysis failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <AppShell>
      <section className="relative isolate flex min-h-[calc(100vh-96px)] items-center px-4 py-12 sm:px-6 lg:px-8">
        <ParticleField />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-6xl relative z-10"
        >
          <div className="mb-10 text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-brand-cyan">
              Step 1 of 2
            </p>
            <p className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base">
              Start with a clear problem description and the AI flow will prepare a
              technician shortlist for the next screen.
            </p>
          </div>

          <ProblemInput
            value={problem}
            onChange={(event) => setProblem(event.target.value)}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />

          {errorMessage ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto mt-6 max-w-3xl rounded-xl border border-status-error/20 bg-status-error/10 px-5 py-4 text-sm text-status-error shadow-[0_0_15px_rgba(239,68,68,0.1)] text-center"
            >
              {errorMessage}
            </motion.div>
          ) : null}
        </motion.div>
      </section>
    </AppShell>
  );
}

export default AIInputPage;
