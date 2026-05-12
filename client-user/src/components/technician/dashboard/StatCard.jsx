import { motion } from "framer-motion";
import { useMemo } from "react";
import Sparkline from "../../ui/Sparkline";

function StatCard({ label, value, hint }) {
  // Generate stable random data for the sparkline based on the label length to keep it consistent
  const dummyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => 10 + ((label.length * i * 3) % 40));
  }, [label]);

  return (
    <motion.div 
      whileHover={{ y: -5, scale: 1.02 }}
      className="glass-panel p-4"
    >
      <div className="glass-card p-5 border-black/5 dark:border-white/[0.05] bg-brand-cyan/5 relative overflow-hidden flex flex-col h-full">
        <div className="absolute top-0 right-0 p-4 opacity-10">
           <div className="w-16 h-16 rounded-full bg-brand-indigo blur-2xl"></div>
        </div>
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-brand-cyan relative z-10">{label}</p>
        <p className="mt-2 font-display text-4xl font-bold text-gray-900 dark:text-white relative z-10">{value}</p>
        <p className="mt-2 text-xs text-text-subtle relative z-10 flex-1">{hint}</p>
        
        <div className="mt-4 h-10 w-full relative z-10">
          <Sparkline data={dummyData} color="#8B5CF6" />
        </div>
      </div>
    </motion.div>
  );
}

export default StatCard;
