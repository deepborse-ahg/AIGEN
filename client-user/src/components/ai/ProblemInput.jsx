function ProblemInput({ value, onChange, onSubmit, isLoading }) {
  return (
    <div className="glass-panel mx-auto w-full max-w-3xl p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
         <div className="w-32 h-32 rounded-full bg-brand-cyan blur-3xl"></div>
      </div>
      <div className="glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-8 relative z-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-indigo/30 bg-brand-indigo/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cyan shadow-[0_0_15px_rgba(99,102,241,0.1)]">
          AI Problem Intake
        </div>

        <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
          Tell GEN-SERV what needs fixing.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-muted sm:text-lg">
          Describe the issue in your own words and we&apos;ll simulate the AI workflow
          to identify the service category, estimate pricing, and surface the best-fit
          technicians.
        </p>

        <div className="mt-8">
          <label htmlFor="problem" className="mb-3 block text-sm font-semibold text-text-main">
            Home issue description
          </label>
          <textarea
            id="problem"
            value={value}
            onChange={onChange}
            placeholder="Example: My bedroom AC is blowing warm air, making noise, and dripping water after running for 20 minutes."
            className="glass-input min-h-[220px] w-full"
          />
        </div>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-black/5 dark:border-white/5">
          <p className="max-w-xl text-sm leading-relaxed text-text-subtle">
            Tip: include symptoms, location in the home, urgency, and anything already
            tried for more accurate suggestions.
          </p>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading}
            className={`glass-button min-w-[190px] px-7 py-4 text-sm font-semibold text-text-main shadow-glow disabled:cursor-not-allowed ${isLoading ? "animate-pulse opacity-80" : ""}`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: "300ms" }}></span>
                <span className="ml-2">Analyzing with AI...</span>
              </span>
            ) : (
              "Analyze Problem"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProblemInput;
