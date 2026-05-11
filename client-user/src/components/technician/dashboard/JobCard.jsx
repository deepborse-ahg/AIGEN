const nextStatuses = ["accepted", "on_the_way", "arrived", "in_progress", "completed"];
const statusButtonLabel = {
  accepted: "Accept",
  on_the_way: "On The Way",
  arrived: "Arrived",
  in_progress: "Start Work",
  completed: "Complete Booking"
};
const allowedTransitions = {
  negotiating: ["accepted"],
  accepted: ["on_the_way"],
  on_the_way: ["arrived"],
  arrived: ["in_progress"],
  in_progress: ["completed"]
};

function formatStatus(status) {
  return status.replaceAll("_", " ");
}

function JobCard({ job, onUpdateStatus }) {
  return (
    <div className="fade-up rounded-[28px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
      <div className="rounded-[24px] border border-white/10 bg-slate-950/45 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-brand-blue">Active job</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">{job.customerName}</h3>
            <p className="mt-2 text-sm text-slate-400">{job.address}</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold capitalize text-emerald-100">
            {formatStatus(job.status)}
          </div>
        </div>

        <p className="mt-5 text-sm leading-7 text-slate-300">{job.problem}</p>
        <p className="mt-4 text-sm font-semibold text-white">{job.price}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {nextStatuses.map((status) => {
            const isEnabled = allowedTransitions[job.status]?.includes(status);
            return (
            <button
              key={status}
              type="button"
              disabled={!isEnabled}
              onClick={() => onUpdateStatus(job.id, status)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${
                job.status === status
                  ? "bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue text-white shadow-glow"
                  : "border border-white/10 bg-white/5 text-white hover:bg-white/10"
              }`}
            >
              {statusButtonLabel[status] ?? formatStatus(status)}
            </button>
          );
          })}
        </div>
      </div>
    </div>
  );
}

export default JobCard;
