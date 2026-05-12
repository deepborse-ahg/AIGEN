import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ParticleField from "./ParticleField";

const categories = ["Plumbing", "Electrical", "Appliance Repair", "HVAC", "Painting", "Handyman"];

const steps = [
  { title: "Describe issue", description: "Tell us the problem in plain language." },
  { title: "Get matched", description: "Receive category, pricing, and top technicians." },
  { title: "Track live", description: "Book, chat, and monitor progress in realtime." }
];

const carouselSlides = [
  {
    id: 1,
    title: "Verified Professionals",
    description: "Technicians are approved through admin verification before listing.",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=80"
  },
  {
    id: 2,
    title: "Live Booking Timeline",
    description: "Follow status updates from request to completion in realtime.",
    image:
      "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1400&q=80"
  },
  {
    id: 3,
    title: "Smarter Service Matching",
    description: "AI recommends relevant categories and best-fit nearby experts.",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80"
  }
];

function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % carouselSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-4 sm:px-6 lg:px-8 lg:pb-24">
      <ParticleField />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(56,189,248,0.24),transparent_30%),radial-gradient(circle_at_90%_10%,rgba(129,140,248,0.24),transparent_28%),radial-gradient(circle_at_50%_100%,rgba(236,72,153,0.2),transparent_30%)]" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-fuchsia-300/35 bg-fuchsia-400/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia-100">
              AI-powered Home Services
            </span>
            <h1 className="font-display text-4xl font-bold leading-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">
              A smarter way to book home services.
            </h1>
            <p className="max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
              GEN-SERV helps you diagnose issues, find verified technicians, and manage the full
              booking lifecycle with live updates.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/ai"
                className="rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 px-6 py-3 text-center text-sm font-semibold text-gray-900 dark:text-white shadow-soft transition hover:-translate-y-0.5"
              >
                Start AI Diagnosis
              </Link>
              <Link
                to="/login"
                className="rounded-full border border-white/30 bg-black/10 dark:bg-white/10 px-6 py-3 text-center text-sm font-semibold text-gray-900 dark:text-white transition hover:bg-white/20"
              >
                Sign In
              </Link>
            </div>
            <div id="categories" className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <span
                  key={category}
                  className="rounded-full border border-white/25 bg-black/10 dark:bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100"
                >
                  {category}
                </span>
              ))}
            </div>
          </div>

          <div className="float-slower rounded-2xl border border-black/20 dark:border-white/20 bg-black/10 dark:bg-white/10 p-4 shadow-soft backdrop-blur-md">
            <div className="relative overflow-hidden rounded-xl border border-black/20 dark:border-white/20">
              <img
                src={carouselSlides[activeSlide].image}
                alt={carouselSlides[activeSlide].title}
                className="h-[280px] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-xs uppercase tracking-[0.16em] text-fuchsia-200">Live Showcase</p>
                <h2 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
                  {carouselSlides[activeSlide].title}
                </h2>
                <p className="mt-1 text-sm text-slate-200">
                  {carouselSlides[activeSlide].description}
                </p>
              </div>
            </div>
            <div className="mt-3 flex justify-center gap-2">
              {carouselSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  className={`h-2.5 rounded-full transition ${
                    activeSlide === index ? "w-7 bg-fuchsia-300" : "w-2.5 bg-white/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div id="how-it-works" className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-2xl border border-black/20 dark:border-white/20 bg-black/10 dark:bg-white/10 p-4 shadow-soft backdrop-blur-md"
            >
              <div className="rounded-xl border border-black/20 dark:border-white/20 bg-slate-900/30 p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-fuchsia-400/25 text-sm font-bold text-fuchsia-100">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-gray-900 dark:text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-200">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
