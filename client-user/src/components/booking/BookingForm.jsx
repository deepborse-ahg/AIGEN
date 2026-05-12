function BookingForm({ formData, onChange, onSubmit, technician, isSubmitting }) {
  return (
    <div className="glass-panel p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
         <div className="w-48 h-48 rounded-full bg-brand-cyan blur-3xl"></div>
      </div>
      <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-8 z-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between border-b border-black/5 dark:border-white/5 pb-8">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-brand-cyan">Booking Request</p>
            <h1 className="mt-3 font-display text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl tracking-tight">Reserve {technician.name}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-muted">
              Share your contact and service details. Next we connect this with live availability,
              pricing negotiation, and realtime chat.
            </p>
          </div>

          <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] px-6 py-5 min-w-[160px]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle">Estimated Range</p>
            <p className="mt-2 text-2xl font-display font-bold text-brand-cyan">{technician.priceRange}</p>
          </div>
        </div>

        <form className="mt-8 space-y-6" onSubmit={onSubmit}>
          <div>
            <label htmlFor="customer-name" className="mb-3 block text-sm font-semibold text-text-main">Name</label>
            <input 
              id="customer-name" 
              name="name" 
              type="text" 
              required 
              value={formData.name} 
              onChange={onChange} 
              placeholder="Enter your full name" 
              className="glass-input w-full" 
            />
          </div>

          <div>
            <label htmlFor="service-address" className="mb-3 block text-sm font-semibold text-text-main">Address</label>
            <input 
              id="service-address" 
              name="address" 
              type="text" 
              required 
              value={formData.address} 
              onChange={onChange} 
              placeholder="Enter your service address" 
              className="glass-input w-full" 
            />
          </div>

          <div>
            <label htmlFor="booking-problem" className="mb-3 block text-sm font-semibold text-text-main">Problem</label>
            <textarea 
              id="booking-problem" 
              name="problem" 
              required 
              value={formData.problem} 
              onChange={onChange} 
              placeholder="Describe the issue you want fixed" 
              className="glass-input min-h-[180px] w-full" 
            />
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting} 
            className="glass-button w-full sm:w-auto px-8 py-4 text-sm font-semibold text-text-main shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Confirming..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookingForm;
