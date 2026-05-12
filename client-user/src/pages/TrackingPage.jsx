import { Link, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";

import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import TrackingTimeline from "../components/tracking/TrackingTimeline";
import { getBookingById } from "../services/bookingService";
import { connectBookingSocket } from "../services/chatService";
import { buildUserAppUrl } from "../utils/appUrls";
import { submitReview } from "../services/reviewService";

const ShellComponent =
  typeof AppShell === "function"
    ? AppShell
    : ({ children }) => <div className="min-h-screen bg-base text-gray-900 dark:text-white">{children}</div>;
const LinkComponent =
  typeof Link === "function"
    ? Link
    : ({ to, children, ...props }) => (
        <a href={typeof to === "string" ? to : "#"} {...props}>
          {children}
        </a>
      );
const ParticleComponent = typeof ParticleField === "function" ? ParticleField : () => null;
const TimelineComponent =
  typeof TrackingTimeline === "function"
    ? TrackingTimeline
    : ({ timeline = [] }) => (
    <div className="space-y-4">
      {timeline.map((item, index) => (
        <div
          key={`${item.status}-${index}`}
          className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 text-gray-900 dark:text-white"
        >
          <p className="text-sm font-semibold capitalize">{item.status?.replaceAll("_", " ")}</p>
          <p className="mt-2 text-sm text-text-subtle">{item.description}</p>
        </div>
      ))}
    </div>
  );

function TrackingPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let disconnectSocket;

    async function loadBooking() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await getBookingById(id);

        if (isMounted) {
          setBooking(data);
          setIsLoading(false);
        }

        disconnectSocket = connectBookingSocket(
          id,
          () => {},
          (updatedBooking) => {
            setBooking(updatedBooking);
          }
        );
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.response?.data?.message ?? "Unable to load tracking details.");
          setIsLoading(false);
        }
      }
    }

    loadBooking();

    return () => {
      isMounted = false;
      disconnectSocket?.();
    };
  }, [id]);

  return (
    <ShellComponent>
      <section className="relative isolate px-4 py-12 sm:px-6 lg:px-8">
        <ParticleComponent />
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="mb-6 flex justify-end">
            <div className="flex gap-3">
              <LinkComponent
                to={booking ? buildUserAppUrl(`/chat/${booking.id}`) : buildUserAppUrl("/")}
                className="glass-button px-5 py-3 text-sm font-semibold text-text-main"
              >
                Open chat
              </LinkComponent>
              {booking?.status === "completed" ? (
                <button
                  type="button"
                  onClick={async () => {
                    if (reviewSubmitted || isSubmittingReview) return;
                    setIsSubmittingReview(true);
                    try {
                      await submitReview(booking.id, { rating: reviewRating, comment: reviewComment });
                      setReviewSubmitted(true);
                    } catch (error) {
                      setErrorMessage(error.response?.data?.message ?? "Unable to submit review.");
                    } finally {
                      setIsSubmittingReview(false);
                    }
                  }}
                  className="glass-button bg-brand-indigo/20 border-brand-indigo/30 hover:bg-brand-indigo/40 px-5 py-3 text-sm font-semibold text-brand-cyan shadow-glow"
                >
                  {reviewSubmitted ? "Review submitted" : isSubmittingReview ? "Submitting..." : "Submit review"}
                </button>
              ) : null}
            </div>
          </div>

          {isLoading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 text-center">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Loading tracking</p>
              <p className="mt-4 text-text-muted">Fetching the latest technician and status updates.</p>
            </motion.div>
          ) : errorMessage ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-status-error/20 bg-status-error/10 p-8 text-center">
              <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Tracking unavailable</h1>
              <p className="mt-4 text-status-error">{errorMessage}</p>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-6">
                <div className="glass-panel p-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
                     <div className="w-32 h-32 rounded-full bg-brand-indigo blur-3xl"></div>
                  </div>
                  <div className="glass-card p-6 border-black/5 dark:border-white/[0.05] bg-surface/40 relative z-10">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">
                      Tracking Overview
                    </p>
                    <h1 className="mt-4 font-display text-4xl font-bold text-gray-900 dark:text-white tracking-tight">
                      {booking.technicianName}
                    </h1>
                    <p className="mt-2 text-sm text-text-subtle">{booking.technicianSpecialty}</p>

                    <div className="mt-6 space-y-4">
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-sm text-text-subtle">Current status</p>
                        <p className="mt-2 text-xl font-semibold capitalize text-brand-cyan">
                          {booking.status.replaceAll("_", " ")}
                        </p>
                      </div>
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-sm text-text-subtle">Scheduled visit</p>
                        <p className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">{booking.scheduledFor}</p>
                      </div>
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-sm text-text-subtle">Problem</p>
                        <p className="mt-2 text-base leading-relaxed text-gray-900 dark:text-white">{booking.problem}</p>
                      </div>
                      <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                        <p className="text-sm text-text-subtle">Service address</p>
                        <p className="mt-2 text-base leading-relaxed text-gray-900 dark:text-white">{booking.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                   <div className="w-32 h-32 rounded-full bg-brand-cyan blur-3xl"></div>
                </div>
                <div className="glass-card p-6 border-black/5 dark:border-white/[0.05] bg-surface/40 relative z-10">
                  <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Timeline</p>
                  <h2 className="mt-4 font-display text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Job progress</h2>
                  <p className="mt-3 text-sm leading-relaxed text-text-muted">
                    Follow the booking from request creation through completion. The highlighted
                    step reflects the most recent update.
                  </p>

                  <div className="mt-8">
                    <TimelineComponent timeline={booking.timeline} currentStatus={booking.status} />
                  </div>
                  {booking.status === "completed" && !reviewSubmitted ? (
                    <div className="mt-6 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">Rate your technician</p>
                      <div className="mt-3 flex gap-2">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setReviewRating(value)}
                            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                              reviewRating === value ? "bg-brand-indigo/30 text-brand-cyan border border-brand-indigo/30" : "bg-black/5 dark:bg-white/5 text-text-subtle hover:bg-black/10 dark:bg-white/10 border border-transparent"
                            }`}
                          >
                            {value}
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={reviewComment}
                        onChange={(event) => setReviewComment(event.target.value)}
                        placeholder="Share your experience"
                        className="glass-input mt-4 w-full"
                        rows={3}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </ShellComponent>
  );
}

export default TrackingPage;
