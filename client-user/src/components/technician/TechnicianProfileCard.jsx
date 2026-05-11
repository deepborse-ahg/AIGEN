import { Link } from "react-router-dom";

function TechnicianProfileCard({ technician, problemText, reviews = [] }) {
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(236,72,153,0.16),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.14),_transparent_32%)]" />

      <div className="relative rounded-[28px] border border-white/10 bg-slate-950/45 p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-[24px] bg-gradient-to-br ${technician.accent} text-xl font-bold text-white shadow-glow`}
            >
              {technician.initials}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-blue">
                Technician Profile
              </p>
              <h1 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
                {technician.name}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-8 text-slate-300">
                {technician.specialty}
              </p>
            </div>
          </div>

          <div className="rounded-[24px] border border-emerald-400/15 bg-emerald-400/10 px-5 py-4">
            <p className="text-xs uppercase tracking-[0.24em] text-emerald-200">
              Availability
            </p>
            <p className="mt-2 text-sm font-semibold text-white">{technician.availability}</p>
            <p className="mt-1 text-xs text-slate-300">{technician.liveStatus}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Rating</p>
            <p className="mt-2 text-2xl font-semibold text-white">{technician.rating}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Experience</p>
            <p className="mt-2 text-2xl font-semibold text-white">{technician.experience}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Distance</p>
            <p className="mt-2 text-2xl font-semibold text-white">{technician.distance}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Price</p>
            <p className="mt-2 text-2xl font-semibold text-white">{technician.priceRange}</p>
            <p className="mt-1 text-sm text-slate-400">{technician.basePrice}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">About</p>
            <p className="mt-4 text-base leading-8 text-slate-300">{technician.description}</p>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Performance</p>
              <p className="mt-4 text-lg font-semibold text-white">{technician.completedJobs}</p>
              <p className="mt-2 text-sm text-slate-400">{technician.responseTime}</p>
              <p className="mt-2 text-sm text-slate-400">{technician.matchScore} AI match</p>
            </div>

            <Link
              to={`/booking/${technician.id}`}
              state={{ technicianName: technician.name, problemText, technician }}
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-6 py-4 text-sm font-semibold text-white shadow-glow transition duration-300 hover:scale-[1.03]"
            >
              Book Now
            </Link>
          </div>
        </div>
        <div className="mt-6 rounded-[28px] border border-white/10 bg-white/5 p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Recent Reviews</p>
          <div className="mt-4 space-y-3">
            {reviews.length ? (
              reviews.slice(0, 4).map((review) => (
                <div key={review.id} className="rounded-2xl border border-white/10 bg-slate-900/30 p-4">
                  <p className="text-sm text-white">{`Rating: ${review.rating}/5`}</p>
                  <p className="mt-1 text-sm text-slate-300">{review.comment || "No written comment."}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-300">No reviews yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TechnicianProfileCard;
