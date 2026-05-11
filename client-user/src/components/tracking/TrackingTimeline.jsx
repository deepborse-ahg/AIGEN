const trackingSteps = [
  "pending",
  "negotiating",
  "accepted",
  "on_the_way",
  "arrived",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
  "disputed"
];

function formatStatus(status) {
  return status.replaceAll("_", " ");
}

function TrackingTimeline({ timeline, currentStatus }) {
  const currentIndex = trackingSteps.indexOf(currentStatus);

  return (
    <div className="space-y-6">
      {timeline.map((item, index) => {
        const stepIndex = trackingSteps.indexOf(item.status);
        const isComplete = stepIndex !== -1 && currentIndex !== -1 && stepIndex <= currentIndex;
        const isCurrent = item.status === currentStatus;

        return (
          <div key={item.status} className="relative flex gap-4">
            <div className="relative flex flex-col items-center">
              <div
                className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border text-sm font-semibold transition duration-300 ${
                  isCurrent
                    ? "border-fuchsia-300/60 bg-gradient-to-br from-brand-pink via-brand-purple to-brand-blue text-white shadow-glow"
                    : isComplete
                      ? "border-emerald-300/30 bg-emerald-400/15 text-emerald-100"
                      : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </div>
              {index < timeline.length - 1 ? (
                <div
                  className={`mt-2 h-20 w-px ${
                    isComplete ? "bg-gradient-to-b from-brand-blue to-brand-purple" : "bg-white/10"
                  }`}
                />
              ) : null}
            </div>

            <div
              className={`flex-1 rounded-[26px] border p-5 transition duration-300 ${
                isCurrent
                  ? "border-white/20 bg-white/10 shadow-glow"
                  : isComplete
                    ? "border-emerald-400/20 bg-emerald-400/10"
                    : "border-white/10 bg-white/5"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    {formatStatus(item.status)}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">{item.label}</h3>
                </div>
                <span
                  className={`inline-flex w-fit rounded-full px-3 py-2 text-xs font-semibold ${
                    isCurrent
                      ? "bg-fuchsia-400/15 text-fuchsia-100"
                      : isComplete
                        ? "bg-emerald-400/15 text-emerald-100"
                        : "bg-white/5 text-slate-400"
                  }`}
                >
                  {isCurrent ? "Current" : isComplete ? "Completed" : "Upcoming"}
                </span>
              </div>

              <p className="mt-3 text-sm leading-7 text-slate-300">{item.description}</p>
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">
                {item.timestamp ? new Date(item.timestamp).toLocaleString() : "Waiting for update"}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TrackingTimeline;
