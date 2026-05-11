import { useRealtime } from "../../../context/technician/RealtimeContext";

function Topbar({ title, subtitle }) {
  const { liveStatus, counters } = useRealtime();
  return (
    <header className="rounded-2xl border border-sky-200 bg-white/85 p-4 shadow-soft backdrop-blur">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-blue-600">Technician Portal</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{subtitle}</p>
          </div>
          <div className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
            {`Field status: ${liveStatus} | Completed: ${counters.completedJobs}`}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
