function BookingForm({ formData, onChange, onSubmit, technician, isSubmitting }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-soft backdrop-blur">
      <div className="relative rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Booking Request</p>
            <h1 className="mt-3 font-display text-4xl font-bold text-slate-900 sm:text-5xl">Reserve {technician.name}</h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
              Share your contact and service details. Next we connect this with live availability,
              pricing negotiation, and realtime chat.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Estimated Range</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{technician.priceRange}</p>
          </div>
        </div>

        <form className="mt-8 space-y-5" onSubmit={onSubmit}>
          <div>
            <label htmlFor="customer-name" className="mb-3 block text-sm font-semibold text-slate-800">Name</label>
            <input id="customer-name" name="name" type="text" required value={formData.name} onChange={onChange} placeholder="Enter your full name" className="w-full rounded-xl border border-slate-300 bg-white px-5 py-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:shadow-[0_0_0_4px_rgba(56,189,248,0.12)]" />
          </div>

          <div>
            <label htmlFor="service-address" className="mb-3 block text-sm font-semibold text-slate-800">Address</label>
            <input id="service-address" name="address" type="text" required value={formData.address} onChange={onChange} placeholder="Enter your service address" className="w-full rounded-xl border border-slate-300 bg-white px-5 py-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:shadow-[0_0_0_4px_rgba(56,189,248,0.12)]" />
          </div>

          <div>
            <label htmlFor="booking-problem" className="mb-3 block text-sm font-semibold text-slate-800">Problem</label>
            <textarea id="booking-problem" name="problem" required value={formData.problem} onChange={onChange} placeholder="Describe the issue you want fixed" className="min-h-[180px] w-full rounded-xl border border-slate-300 bg-white px-5 py-4 text-base leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:shadow-[0_0_0_4px_rgba(56,189,248,0.12)]" />
          </div>

          <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 px-7 py-4 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5">
            {isSubmitting ? "Confirming..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookingForm;
