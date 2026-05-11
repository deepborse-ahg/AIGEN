import { Link, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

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
    : ({ children }) => <div className="min-h-screen bg-base text-white">{children}</div>;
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
          className="rounded-[24px] border border-white/10 bg-white/5 p-4 text-white"
        >
          <p className="text-sm font-semibold capitalize">{item.status?.replaceAll("_", " ")}</p>
          <p className="mt-2 text-sm text-slate-300">{item.description}</p>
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
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex justify-end">
            <div className="flex gap-3">
              <LinkComponent
                to={booking ? buildUserAppUrl(`/chat/${booking.id}`) : buildUserAppUrl("/")}
                className="inline-flex rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.03] hover:bg-white/10"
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
                  className="inline-flex rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-5 py-3 text-sm font-semibold text-white"
                >
                  {reviewSubmitted ? "Review submitted" : isSubmittingReview ? "Submitting..." : "Submit review"}
                </button>
              ) : null}
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-[32px] border border-white/10 bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <p className="text-sm uppercase tracking-[0.24em] text-brand-blue">Loading tracking</p>
              <p className="mt-4 text-slate-300">Fetching the latest technician and status updates.</p>
            </div>
          ) : errorMessage ? (
            <div className="rounded-[32px] border border-rose-400/20 bg-rose-400/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <h1 className="font-display text-3xl font-bold text-white">Tracking unavailable</h1>
              <p className="mt-4 text-rose-100">{errorMessage}</p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-6">
                <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
                  <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6">
                    <p className="text-xs uppercase tracking-[0.24em] text-brand-blue">
                      Tracking Overview
                    </p>
                    <h1 className="mt-4 font-display text-4xl font-bold text-white">
                      {booking.technicianName}
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">{booking.technicianSpecialty}</p>

                    <div className="mt-6 space-y-4">
                      <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Current status</p>
                        <p className="mt-2 text-xl font-semibold capitalize text-white">
                          {booking.status.replaceAll("_", " ")}
                        </p>
                      </div>
                      <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Scheduled visit</p>
                        <p className="mt-2 text-xl font-semibold text-white">{booking.scheduledFor}</p>
                      </div>
                      <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Problem</p>
                        <p className="mt-2 text-base leading-7 text-white">{booking.problem}</p>
                      </div>
                      <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Service address</p>
                        <p className="mt-2 text-base leading-7 text-white">{booking.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6">
                  <p className="text-xs uppercase tracking-[0.24em] text-brand-blue">Timeline</p>
                  <h2 className="mt-4 text-2xl font-semibold text-white">Job progress</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    Follow the booking from request creation through completion. The highlighted
                    step reflects the most recent update.
                  </p>

                  <div className="mt-8">
                    <TimelineComponent timeline={booking.timeline} currentStatus={booking.status} />
                  </div>
                  {booking.status === "completed" && !reviewSubmitted ? (
                    <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="text-sm text-white">Rate your technician</p>
                      <div className="mt-2 flex gap-2">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setReviewRating(value)}
                            className={`rounded-full px-3 py-1 text-sm ${
                              reviewRating === value ? "bg-brand-blue text-white" : "bg-white/10 text-slate-200"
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
                        className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white"
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </ShellComponent>
  );
}

export default TrackingPage;
