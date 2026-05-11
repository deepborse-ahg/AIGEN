import { motion } from "framer-motion";

function Topbar({ title, subtitle }) {
  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
      className="glass-panel p-4 sticky top-4 z-40"
    >
      <div className="rounded-xl border border-white/[0.05] bg-surface/50 p-5 shadow-inner">
        <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Operations Center</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">{subtitle}</p>
      </div>
    </motion.header>
  );
}

export default Topbar;
