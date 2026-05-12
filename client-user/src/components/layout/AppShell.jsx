import Navbar from "./Navbar";
import AIAssistantPopup from "../ai/AIAssistantPopup";
import CustomCursor from "./CustomCursor";
import ParticleField from "../home/ParticleField";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeProvider";

function AppShell({ children }) {
  const [spot, setSpot] = useState({ x: 50, y: 20 });
  const { theme } = useTheme();

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setSpot({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Determine actual active theme (resolves 'system' to light/dark)
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <div className="relative min-h-screen overflow-hidden bg-base text-text-main selection:bg-brand-indigo/30 selection:text-gray-900 dark:text-white transition-colors duration-500">
      <CustomCursor />
      
      {/* Background Effects */}
      <div className={`pointer-events-none fixed inset-0 z-0 aurora-bg transition-opacity duration-700 ${isDark ? 'opacity-100' : 'opacity-0'}`} />
      <div className={`pointer-events-none fixed inset-0 z-0 light-aurora-bg transition-opacity duration-700 ${isDark ? 'opacity-0' : 'opacity-100'}`} />
      
      <div className={`pointer-events-none fixed inset-0 z-0 bg-hero-grid bg-[size:72px_72px] transition-opacity duration-700 ${isDark ? 'opacity-40' : 'opacity-20'}`} />
      <div className={`pointer-events-none fixed inset-0 z-0 noise-overlay transition-opacity duration-700 ${isDark ? 'opacity-100' : 'opacity-60'}`} />
      
      {/* Mouse Reactive Glow */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
        animate={{
          background: `radial-gradient(600px circle at ${spot.x}% ${spot.y}%, ${isDark ? 'rgba(99,102,241,0.12)' : 'rgba(79,70,229,0.05)'}, transparent 40%)`
        }}
      />
      
      <ParticleField />

      <Navbar />
      <main className="relative z-10 pt-24 sm:pt-28 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>
      <AIAssistantPopup />
    </div>
  );
}

export default AppShell;
