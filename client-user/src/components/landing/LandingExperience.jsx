import { useMemo, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Check, ChevronDown, CirclePlay, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";

const trusted = ["Stripe", "Linear", "Vercel", "Notion", "Framer", "Raycast"];

const features = [
  { title: "Smart Dispatch", text: "AI routing assigns the best technician in seconds.", wide: true },
  { title: "Live Tracking", text: "Customers watch every status update in real-time." },
  { title: "Instant Chat", text: "In-app communication reduces missed calls and delays." },
  { title: "Revenue Pulse", text: "Clear analytics from booking to payout.", tall: true },
  { title: "Automated Reviews", text: "Post-service feedback loops improve quality instantly." }
];

const plans = [
  { name: "Starter", price: "$49", text: "For early teams scaling first operations." },
  { name: "Growth", price: "$149", text: "For multi-city teams needing advanced workflows.", featured: true },
  { name: "Scale", price: "$399", text: "For enterprise-level service orchestration." }
];

const faqs = [
  ["How fast can we launch?", "Most teams go live in under 7 days with migration support."],
  ["Can we keep our branding?", "Yes. White-label controls are available for every customer touchpoint."],
  ["Does it support realtime updates?", "Yes, booking, chat, tracking and analytics update in real time."]
];

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay }}
    >
      {children}
    </motion.div>
  );
}

function MagneticButton({ children, to, primary }) {
  const [style, setStyle] = useState({});
  return (
    <motion.div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / 8;
        const y = (e.clientY - (r.top + r.height / 2)) / 8;
        setStyle({ transform: `translate(${x}px, ${y}px)` });
      }}
      onMouseLeave={() => setStyle({ transform: "translate(0px,0px)" })}
      className="inline-flex"
    >
      <Link
        to={to}
        style={style}
        className={`relative rounded-full px-6 py-3 text-sm font-semibold transition duration-300 ${primary ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_36px_rgba(139,92,246,0.4)]" : "border border-white/20 bg-white/5 text-zinc-100"}`}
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
    <div ref={ref} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
      <p className="text-3xl font-bold text-zinc-50">{n}+</p>
      <p className="mt-2 text-sm text-zinc-400">{label}</p>
    </div>
  );
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between px-5 py-4 text-left">
        <span className="font-medium text-zinc-100">{q}</span>
        <ChevronDown className={`h-4 w-4 text-zinc-400 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="px-5 pb-4 text-sm text-zinc-400">{a}</p>}
    </div>
  );
}

export default function LandingExperience() {
  return (
    <div className="relative mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#09090b]/70 px-6 pb-16 pt-24 sm:px-10">
        <div className="aurora absolute inset-0 opacity-70" />
        <div className="noise absolute inset-0 opacity-20" />
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-violet-300" /> New: AI-powered service orchestration
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight text-zinc-50 sm:text-6xl">
            The operating system for
            <span className="gradient-text"> modern field services</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base text-zinc-400 sm:text-lg">
            Deliver Apple-smooth customer experiences with real-time booking, intelligent dispatch, and high-trust execution.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton to="/ai" primary>Start Free <ArrowRight className="ml-1 inline h-4 w-4" /></MagneticButton>
            <MagneticButton to="/login"><CirclePlay className="mr-1 inline h-4 w-4" /> Watch Demo</MagneticButton>
          </div>
        </Reveal>
      </section>

      <Reveal delay={0.06}>
        <section className="mt-10">
          <p className="text-center text-xs uppercase tracking-[0.25em] text-zinc-500">Trusted by modern teams</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {trusted.map((name) => (
              <div key={name} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm text-zinc-300">{name}</div>
            ))}
          </div>
        </section>
      </Reveal>

      <section className="mt-14">
        <Reveal><h2 className="text-3xl font-bold text-zinc-50 sm:text-4xl">Features Bento Grid</h2></Reveal>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-6">
          {features.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.04}>
              <motion.div
                whileHover={{ y: -6, rotateX: 2, rotateY: -2 }}
                className={`group h-full rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl ${item.wide ? "md:col-span-4" : "md:col-span-2"} ${item.tall ? "md:row-span-2" : ""}`}
              >
                <ShieldCheck className="h-5 w-5 text-cyan-300" />
                <h3 className="mt-4 text-lg font-semibold text-zinc-100">{item.title}</h3>
                <p className="mt-2 text-sm text-zinc-400">{item.text}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="mt-14 grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 lg:grid-cols-2">
          <div>
            <h3 className="text-3xl font-bold text-zinc-50">Interactive Product Showcase</h3>
            <p className="mt-3 text-zinc-400">One dashboard for booking, technician operations, revenue, and customer experience.</p>
            <div className="mt-5 space-y-3">
              {["Realtime booking funnel", "AI urgency scoring", "Built-in chat and notifications"].map((it) => (
                <div key={it} className="flex items-center gap-2 text-sm text-zinc-300"><Check className="h-4 w-4 text-violet-300" /> {it}</div>
              ))}
            </div>
          </div>
          <motion.div whileHover={{ scale: 1.01 }} className="relative rounded-2xl border border-violet-300/30 bg-gradient-to-br from-violet-500/20 via-transparent to-cyan-400/20 p-5">
            <div className="absolute inset-0 rounded-2xl border border-violet-200/20 shadow-[0_0_45px_rgba(124,58,237,0.22)]" />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="skeleton h-24 rounded-xl border border-white/10 bg-black/30" />
              <div className="skeleton h-24 rounded-xl border border-white/10 bg-black/30" />
              <div className="skeleton col-span-2 h-40 rounded-xl border border-white/10 bg-black/30" />
            </div>
          </motion.div>
        </section>
      </Reveal>

      <section className="mt-14 grid gap-4 sm:grid-cols-3">
        <Counter value={12000} label="Bookings processed" />
        <Counter value={98} label="CSAT score" />
        <Counter value={42} label="Average response time (mins)" />
      </section>

      <Reveal>
        <section className="mt-14">
          <h3 className="text-3xl font-bold text-zinc-50">Testimonials</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {["Operations Lead", "Founder", "Head of CX"].map((role, i) => (
              <div key={role} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <Star className="h-4 w-4 text-violet-300" />
                <p className="mt-3 text-sm text-zinc-300">“GEN-SERV gave us startup speed with enterprise polish.”</p>
                <p className="mt-4 text-xs text-zinc-500">{role}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-14">
          <h3 className="text-3xl font-bold text-zinc-50">Pricing</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.name} className={`rounded-2xl border p-6 ${p.featured ? "border-violet-400/60 bg-violet-500/10 shadow-[0_0_36px_rgba(139,92,246,0.35)]" : "border-white/10 bg-white/5"}`}>
                <p className="text-sm text-zinc-300">{p.name}</p>
                <p className="mt-2 text-4xl font-bold text-zinc-50">{p.price}<span className="text-base text-zinc-400">/mo</span></p>
                <p className="mt-3 text-sm text-zinc-400">{p.text}</p>
                <button className="mt-5 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm text-zinc-100 transition hover:bg-white/10">Choose plan</button>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-14 grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-3xl font-bold text-zinc-50">Frequently asked questions</h3>
            <p className="mt-3 text-zinc-400">Everything you need before launching.</p>
          </div>
          <div className="space-y-3">
            {faqs.map(([q, a]) => <FAQItem key={q} q={q} a={a} />)}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-14 rounded-3xl border border-white/10 bg-gradient-to-r from-violet-600/30 to-cyan-500/20 p-8 text-center">
          <h3 className="text-3xl font-bold text-zinc-50">Ship premium service experiences</h3>
          <p className="mx-auto mt-3 max-w-xl text-zinc-300">Join the next generation of service-first companies building trust through exceptional operations.</p>
          <div className="mt-6">
            <MagneticButton to="/ai" primary>Get Started</MagneticButton>
          </div>
        </section>
      </Reveal>

      <footer className="mt-14 border-t border-white/10 py-8 text-sm text-zinc-500">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} GEN-SERV</p>
          <div className="flex gap-4">
            <a href="#!" className="hover:text-zinc-300">Privacy</a>
            <a href="#!" className="hover:text-zinc-300">Terms</a>
            <a href="#!" className="hover:text-zinc-300">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
