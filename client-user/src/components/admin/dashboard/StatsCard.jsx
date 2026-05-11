function StatsCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-soft backdrop-blur">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs uppercase tracking-[0.16em] text-slate-600">{label}</p>
        <p className="mt-2 font-display text-3xl font-bold text-slate-900">{value}</p>
        <p className="mt-2 text-sm text-slate-600">{hint}</p>
      </div>
    </div>
  );
}

export default StatsCard;
