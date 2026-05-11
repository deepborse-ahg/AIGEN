import { Link, useLocation } from "react-router-dom";

function TechnicianCard({ technician, index }) {
  const location = useLocation();

  return (
    <article
      className="fade-up group relative overflow-hidden rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-soft backdrop-blur transition hover:-translate-y-1 hover:shadow-lg"
      style={{ animationDelay: `${index * 120}ms` }}
    >
      <div className="relative rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-blue-600 text-lg font-bold text-white shadow-soft">
              {technician.initials}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-900">{technician.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{technician.specialty}</p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-right">
            <p className="text-xs uppercase tracking-[0.16em] text-emerald-700">Match</p>
            <p className="mt-1 text-sm font-semibold text-emerald-700">{technician.matchScore}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Rating</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{technician.rating}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Experience</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{technician.experience}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Distance</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{technician.distance}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Price Range</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{technician.priceRange}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-7 text-slate-600">{technician.summary}</p>

          <Link
            to={`/technician/${technician.id}`}
            state={{ problemText: location.state?.problemText, technician }}
            className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            View Profile
          </Link>
        </div>
      </div>
    </article>
  );
}

export default TechnicianCard;
