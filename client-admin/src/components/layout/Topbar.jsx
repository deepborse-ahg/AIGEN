function Topbar({ title, subtitle }) {
  return (
    <header className="rounded-2xl border border-sky-200 bg-white/85 p-4 shadow-soft backdrop-blur">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-blue-600">Operations Center</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{subtitle}</p>
      </div>
    </header>
  );
}

export default Topbar;
