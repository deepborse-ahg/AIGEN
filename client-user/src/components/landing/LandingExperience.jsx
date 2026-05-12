import { useMemo, useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Check, ChevronDown, CirclePlay, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Link } from "react-router-dom";

const trusted = ["Stripe", "Linear", "Vercel", "Notion", "Framer", "Raycast"];

const features = [
  { title: "Smart Dispatch", text: "AI routing assigns the best technician in milliseconds.", wide: true },
  { title: "Live Tracking", text: "Customers watch every status update on a live map." },
  { title: "Instant Chat", text: "In-app communication eliminates missed calls." },
  { title: "Revenue Pulse", text: "Clear analytics from booking to instant payout.", tall: true },
  { title: "Automated Reviews", text: "Post-service feedback loops improve quality instantly." }
];

const plans = [
  { name: "Starter", price: "$49", text: "For early teams scaling first operations." },
  { name: "Growth", price: "$149", text: "For multi-city teams needing advanced workflows.", featured: true },
  { name: "Scale", price: "$399", text: "For enterprise-level service orchestration." }
];

const faqs = [
  ["How fast can we launch?", "Most teams go live in under 7 days with our assisted migration."],
  ["Can we keep our branding?", "Absolutely. White-label controls are available for every customer touchpoint."],
  ["Does it support realtime updates?", "Yes, booking, chat, tracking, and analytics update with zero latency."]
];

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function MagneticButton({ children, to, primary }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const ref = useRef(null);

  const handleMouse = (e) => {
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.1, y: middleY * 0.1 });
  };

  const reset = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className="inline-block"
    >
      <Link
        to={to}
        className={`relative flex items-center justify-center rounded-2xl px-8 py-4 text-sm font-bold tracking-wide transition-all duration-300 ${
          primary 
            ? "bg-white text-base hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.3)]" 
            : "glass-button"
        }`}
      >
        {children}
      </Link>
    </motion.div>
  );
}

function Counter({ value, label }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const n = useMemo(() => (inView ? value : 0), [inView, value]);
  return (
    <div ref={ref} className="glass-panel p-8 text-center group transition-transform duration-500 hover:-translate-y-2">
      <p className="text-5xl font-display font-bold text-gray-900 dark:text-white tracking-tighter group-hover:text-brand-cyan transition-colors">{n}+</p>
      <p className="mt-3 text-sm font-medium tracking-wider uppercase text-text-subtle">{label}</p>
    </div>
  );
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass-card overflow-hidden">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-white/[0.02]">
        <span className="font-semibold text-gray-900 dark:text-white text-lg tracking-tight">{q}</span>
        <ChevronDown className={`h-5 w-5 text-text-muted transition-transform duration-300 ${open ? "rotate-180 text-brand-cyan" : ""}`} />
      </button>
      <motion.div 
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        className="px-6 text-base text-text-muted leading-relaxed"
      >
        <p className="pb-6">{a}</p>
      </motion.div>
    </div>
  );
}

export default function LandingExperience() {
  return (
    <div className="relative mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="relative rounded-[2.5rem] border border-black/10 dark:border-white/10 bg-panel/50 px-6 pb-24 pt-32 sm:px-12 backdrop-blur-2xl text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.15),transparent_50%)] overflow-hidden rounded-[2.5rem]" />
        
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-indigo/30 bg-brand-indigo/10 px-4 py-2 text-xs font-semibold tracking-wide text-brand-indigo shadow-[0_0_20px_rgba(99,102,241,0.2)]">
            <Sparkles className="h-4 w-4" /> The future of service management
          </div>
          
          <h1 className="mt-8 mx-auto max-w-5xl font-display text-5xl font-extrabold tracking-tighter text-gray-900 dark:text-white sm:text-7xl lg:text-8xl leading-tight pb-2">
            Find the perfect <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-cyan via-brand-indigo to-brand-purple animate-gradient-shift">technician instantly.</span>
          </h1>
          
          <p className="mt-8 mx-auto max-w-2xl text-lg text-text-muted sm:text-xl leading-relaxed">
            Our goal is to provide the exact technician you need for any service. Experience intelligent AI dispatch, live tracking, and trusted professionals at your fingertips.
          </p>
          
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <MagneticButton to="/ai" primary>Start Building <ArrowRight className="ml-2 inline h-5 w-5" /></MagneticButton>
            <MagneticButton to="/login"><CirclePlay className="mr-2 inline h-5 w-5 text-brand-cyan" /> Watch Keynote</MagneticButton>
          </div>
        </Reveal>

        {/* Floating Mockup Preview */}
        <Reveal delay={0.2}>
          <div className="mt-20 mx-auto max-w-5xl relative">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-brand-cyan via-brand-indigo to-brand-purple opacity-20 blur-2xl" />
            <div className="relative rounded-2xl border border-black/10 dark:border-white/10 bg-base/80 p-2 shadow-2xl backdrop-blur-xl">
              <div className="h-64 sm:h-96 w-full rounded-xl border border-black/5 dark:border-white/5 bg-surface flex items-center justify-center overflow-hidden relative">
                {/* Abstract Dashboard UI */}
                <div className="absolute inset-0 bg-hero-grid opacity-20" />
                <div className="flex gap-4 p-8 w-full h-full opacity-60">
                   <div className="w-64 h-full rounded-lg border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5" />
                   <div className="flex-1 flex flex-col gap-4">
                      <div className="w-full h-24 rounded-lg border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5" />
                      <div className="w-full flex-1 rounded-lg border border-brand-indigo/20 bg-brand-indigo/5" />
                   </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Trusted By */}
      <Reveal delay={0.1}>
        <section className="mt-24">
          <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-text-subtle">Trusted by forward-thinking teams</p>
          <div className="mt-8 flex flex-wrap justify-center gap-6 opacity-60 grayscale transition-all hover:grayscale-0">
            {trusted.map((name) => (
              <span key={name} className="font-display text-2xl font-bold tracking-tight text-gray-900 dark:text-white">{name}</span>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Bento Grid Features */}
      <section className="mt-32">
        <Reveal><h2 className="font-display text-4xl font-bold tracking-tighter text-gray-900 dark:text-white sm:text-5xl text-center mb-12">Engineered for scale.</h2></Reveal>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-6">
          {features.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -5, scale: 1.01 }}
                className={`group relative h-full overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 bg-panel/40 p-8 backdrop-blur-xl transition-colors hover:bg-white/[0.03] ${item.wide ? "md:col-span-4" : "md:col-span-2"} ${item.tall ? "md:row-span-2" : ""}`}
              >
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-indigo/20 blur-3xl transition-all group-hover:bg-brand-cyan/20" />
                <ShieldCheck className="h-8 w-8 text-brand-cyan" />
                <h3 className="mt-6 font-display text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{item.title}</h3>
                <p className="mt-3 text-base text-text-muted leading-relaxed">{item.text}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="mt-32 grid gap-6 sm:grid-cols-3">
        <Counter value={12000} label="Bookings Processed" />
        <Counter value={99} label="CSAT Score" />
        <Counter value={15} label="Avg Response (Min)" />
      </section>

      {/* Pricing */}
      <Reveal>
        <section className="mt-32">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl font-bold tracking-tighter text-gray-900 dark:text-white sm:text-5xl">Simple, transparent pricing.</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.name} className={`relative overflow-hidden rounded-3xl border p-8 transition-transform duration-500 hover:-translate-y-2 ${p.featured ? "border-brand-indigo/50 bg-brand-indigo/10 shadow-[0_0_40px_rgba(99,102,241,0.15)]" : "border-black/10 dark:border-white/10 bg-panel/50 backdrop-blur-sm"}`}>
                {p.featured && <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-cyan to-brand-indigo" />}
                <p className="text-sm font-bold uppercase tracking-widest text-brand-cyan">{p.name}</p>
                <div className="mt-4 flex items-baseline text-5xl font-display font-extrabold text-gray-900 dark:text-white">
                  {p.price}
                  <span className="ml-1 text-xl font-medium text-text-subtle">/mo</span>
                </div>
                <p className="mt-4 text-base text-text-muted">{p.text}</p>
                <button className={`mt-8 w-full rounded-xl py-4 text-sm font-bold tracking-wide transition-all ${p.featured ? "bg-white text-base hover:scale-105" : "border border-black/20 dark:border-white/20 bg-black/5 dark:bg-white/5 text-gray-900 dark:text-white hover:bg-black/10 dark:bg-white/10"}`}>
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* FAQ */}
      <Reveal>
        <section className="mt-32 mx-auto max-w-4xl">
          <h2 className="font-display text-4xl font-bold tracking-tighter text-gray-900 dark:text-white sm:text-5xl text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map(([q, a]) => <FAQItem key={q} q={q} a={a} />)}
          </div>
        </section>
      </Reveal>

      {/* CTA */}
      <Reveal>
        <section className="mt-32 relative overflow-hidden rounded-[3rem] border border-brand-indigo/20 bg-gradient-to-br from-brand-indigo/20 via-base to-brand-cyan/10 p-16 text-center shadow-glow backdrop-blur-3xl">
          <div className="absolute inset-0 noise-overlay opacity-50" />
          <h2 className="relative z-10 font-display text-4xl font-bold tracking-tighter text-gray-900 dark:text-white sm:text-6xl">Ready to revolutionize <br/> your operations?</h2>
          <p className="relative z-10 mx-auto mt-6 max-w-2xl text-lg text-text-muted">Join the elite service teams building the future on GEN-SERV.</p>
          <div className="relative z-10 mt-10">
            <MagneticButton to="/ai" primary>Deploy Now</MagneticButton>
          </div>
        </section>
      </Reveal>

      {/* Footer */}
      <footer className="mt-24 border-t border-black/10 dark:border-white/10 pt-12 pb-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                <span className="font-display font-bold text-base">G</span>
             </div>
             <span className="font-display font-bold text-gray-900 dark:text-white tracking-tight">GEN-SERV</span>
          </div>
          <div className="flex gap-8 text-sm font-medium text-text-subtle">
            <a href="#!" className="transition-colors hover:text-gray-900 dark:text-white">Product</a>
            <a href="#!" className="transition-colors hover:text-gray-900 dark:text-white">Customers</a>
            <a href="#!" className="transition-colors hover:text-gray-900 dark:text-white">Pricing</a>
            <a href="#!" className="transition-colors hover:text-gray-900 dark:text-white">Changelog</a>
          </div>
        </div>
        <div className="mt-12 text-center text-sm text-text-muted">
          © {new Date().getFullYear()} GEN-SERV Inc. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
