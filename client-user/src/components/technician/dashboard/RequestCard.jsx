function RequestCard({ request, onDecision }) {
  return (
    <div className="fade-up rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-soft backdrop-blur">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-blue-600">Incoming Request</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-900">{request.customerName}</h3>
            <p className="mt-1 text-sm text-slate-600">{request.address}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
            {request.preferredTime}
          </div>
        </div>

        <p className="mt-5 text-sm leading-7 text-slate-700">{request.problem}</p>

        <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-700">
          <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2">Budget {request.budget}</span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2">Booking {request.bookingId}</span>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onDecision(request.id, "accept")}
            className="rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => onDecision(request.id, "reject")}
            className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

export default RequestCard;
