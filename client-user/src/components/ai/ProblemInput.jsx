function ProblemInput({ value, onChange, onSubmit, isLoading }) {
  return (
    <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-soft backdrop-blur">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
          AI Problem Intake
        </div>

        <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Tell GEN-SERV what needs fixing.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
          Describe the issue in your own words and we&apos;ll simulate the AI workflow
          to identify the service category, estimate pricing, and surface the best-fit
          technicians.
        </p>

        <div className="mt-8">
          <label htmlFor="problem" className="mb-3 block text-sm font-semibold text-slate-800">
            Home issue description
          </label>
          <textarea
            id="problem"
            value={value}
            onChange={onChange}
            placeholder="Example: My bedroom AC is blowing warm air, making noise, and dripping water after running for 20 minutes."
            className="min-h-[220px] w-full rounded-xl border border-slate-300 bg-white px-5 py-4 text-base leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:shadow-[0_0_0_4px_rgba(56,189,248,0.12)]"
          />
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-7 text-slate-500">
            Tip: include symptoms, location in the home, urgency, and anything already
            tried for more accurate suggestions.
          </p>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading}
            className="inline-flex min-w-[190px] items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 px-7 py-4 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-75"
          >
            {isLoading ? "Analyzing..." : "Analyze Problem"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProblemInput;
