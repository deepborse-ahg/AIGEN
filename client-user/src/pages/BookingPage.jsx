import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import BookingForm from "../components/booking/BookingForm";
import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import { createBooking } from "../services/bookingService";
import { getTechnicianById } from "../services/technicianService";
import { buildUserAppUrl } from "../utils/appUrls";

function BookingPage() {
  const { id } = useParams();
  const location = useLocation();
  const [technician, setTechnician] = useState(location.state?.technician ?? null);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [isLoading, setIsLoading] = useState(!location.state?.technician);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    problem:
      location.state?.problemText ??
      `Need help with a home service issue from technician ${location.state?.technicianName ?? ""}.`
  });

  useEffect(() => {
    let mounted = true;

    async function loadTechnician() {
      if (location.state?.technician) {
        return;
      }

      try {
        const data = await getTechnicianById(id);
        if (mounted) {
          setTechnician(data);
          setIsLoading(false);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error.response?.data?.message ?? "Unable to load booking details.");
          setIsLoading(false);
        }
      }
    }

    loadTechnician();

    return () => {
      mounted = false;
    };
  }, [id, location.state?.technician]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!technician) {
      return;
    }

    if (!formData.name.trim() || !formData.address.trim() || !formData.problem.trim()) {
      setErrorMessage("Please complete your name, address, and problem details.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const booking = await createBooking({
        technicianId: technician.id,
        customerName: formData.name,
        address: formData.address,
        problem: formData.problem,
        category: technician.category ?? "General Service"
      });

      setCreatedBooking(booking);
      setIsSubmitting(false);
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Booking creation failed.");
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <section className="relative isolate px-4 py-12 sm:px-6 lg:px-8">
        <ParticleField />
        <div className="mx-auto max-w-6xl relative z-10">
          <div className="mb-6 flex justify-end">
            <Link
              to={technician ? `/technician/${technician.id}` : "/ai/results"}
              state={technician ? { technician } : undefined}
              className="glass-button px-5 py-3 text-sm font-semibold text-text-main"
            >
              Back to profile
            </Link>
          </div>

          {isLoading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 text-center">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Loading booking</p>
              <p className="mt-4 text-text-muted">Preparing technician details.</p>
            </motion.div>
          ) : !technician ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-status-error/20 bg-status-error/10 p-8 text-center">
              <p className="text-status-error">{errorMessage || "Technician unavailable."}</p>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]"
            >
              <BookingForm
                formData={formData}
                onChange={handleChange}
                onSubmit={handleSubmit}
                technician={technician}
                isSubmitting={isSubmitting}
              />

              <div className="space-y-6">
                <div className="glass-panel p-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
                     <div className="w-32 h-32 rounded-full bg-brand-indigo blur-3xl"></div>
                  </div>
                  <div className="glass-card p-6 border-black/5 dark:border-white/[0.05] bg-surface/40 relative z-10">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">
                      Booking Summary
                    </p>
                    <h2 className="mt-4 font-display text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{technician.name}</h2>
                    <p className="mt-2 text-sm text-text-subtle">{technician.specialty}</p>

                    <div className="mt-6 space-y-4">
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-sm text-text-subtle">Rating</p>
                        <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{technician.rating}</p>
                      </div>
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-sm text-text-subtle">Distance</p>
                        <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{technician.distance}</p>
                      </div>
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-sm text-text-subtle">Expected price</p>
                        <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white tracking-tight">{technician.priceRange}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {errorMessage ? (
                  <div className="rounded-xl border border-status-error/20 bg-status-error/10 px-5 py-4 text-sm text-status-error shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                    {errorMessage}
                  </div>
                ) : null}

                {createdBooking ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-panel p-6 border-status-success/30 bg-status-success/5 shadow-[0_0_30px_rgba(16,185,129,0.1)]"
                  >
                    <div className="glass-card p-6 border-status-success/20 bg-surface/60 backdrop-blur-md">
                      <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-status-success">
                        Booking confirmed
                      </p>
                      <p className="mt-4 text-base leading-relaxed text-gray-900 dark:text-white">
                        Your booking request has been prepared for <span className="font-semibold text-brand-cyan">{technician.name}</span>. In the
                        next steps, you can track status updates or open the negotiation chat.
                      </p>
                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Link
                          to={buildUserAppUrl(`/tracking/${createdBooking.id}`)}
                          className="glass-button bg-brand-cyan/20 border-brand-cyan/30 hover:bg-brand-cyan/30 px-6 py-3 text-sm font-semibold text-brand-cyan shadow-glow flex-1 text-center"
                        >
                          Track booking
                        </Link>
                        <Link
                          to={buildUserAppUrl(`/chat/${createdBooking.id}`)}
                          className="glass-button px-6 py-3 text-sm font-semibold text-text-main flex-1 text-center"
                        >
                          Open chat
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </AppShell>
  );
}

export default BookingPage;
