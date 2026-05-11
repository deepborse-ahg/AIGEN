import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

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
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex justify-end">
            <Link
              to={technician ? `/technician/${technician.id}` : "/ai/results"}
              state={technician ? { technician } : undefined}
              className="inline-flex rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.03] hover:bg-white/10"
            >
              Back to profile
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-[32px] border border-white/10 bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <p className="text-sm uppercase tracking-[0.24em] text-brand-blue">Loading booking</p>
              <p className="mt-4 text-slate-300">Preparing technician details.</p>
            </div>
          ) : !technician ? (
            <div className="rounded-[32px] border border-rose-400/20 bg-rose-400/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <p className="text-rose-100">{errorMessage || "Technician unavailable."}</p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <BookingForm
                formData={formData}
                onChange={handleChange}
                onSubmit={handleSubmit}
                technician={technician}
                isSubmitting={isSubmitting}
              />

              <div className="space-y-6">
                <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
                  <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6">
                    <p className="text-xs uppercase tracking-[0.24em] text-brand-blue">
                      Booking Summary
                    </p>
                    <h2 className="mt-4 text-2xl font-semibold text-white">{technician.name}</h2>
                    <p className="mt-2 text-sm text-slate-400">{technician.specialty}</p>

                    <div className="mt-6 space-y-4">
                      <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Rating</p>
                        <p className="mt-2 text-lg font-semibold text-white">{technician.rating}</p>
                      </div>
                      <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Distance</p>
                        <p className="mt-2 text-lg font-semibold text-white">{technician.distance}</p>
                      </div>
                      <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Expected price</p>
                        <p className="mt-2 text-lg font-semibold text-white">{technician.priceRange}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {errorMessage ? (
                  <div className="rounded-[28px] border border-rose-400/20 bg-rose-400/10 px-5 py-4 text-sm text-rose-100">
                    {errorMessage}
                  </div>
                ) : null}

                {createdBooking ? (
                  <div className="fade-up rounded-[32px] border border-emerald-400/20 bg-emerald-400/10 p-5 shadow-soft backdrop-blur-2xl">
                    <div className="rounded-[28px] border border-emerald-400/15 bg-slate-950/45 p-6">
                      <p className="text-xs uppercase tracking-[0.24em] text-emerald-200">
                        Booking confirmed
                      </p>
                      <p className="mt-4 text-base leading-8 text-white">
                        Your booking request has been prepared for {technician.name}. In the
                        next steps, you can track status updates or open the negotiation chat.
                      </p>
                      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <Link
                          to={buildUserAppUrl(`/tracking/${createdBooking.id}`)}
                          className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-glow transition duration-300 hover:scale-[1.03]"
                        >
                          Track booking
                        </Link>
                        <Link
                          to={buildUserAppUrl(`/chat/${createdBooking.id}`)}
                          className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.03] hover:bg-white/10"
                        >
                          Open chat
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}

export default BookingPage;
