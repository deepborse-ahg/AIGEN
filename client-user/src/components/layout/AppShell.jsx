import Navbar from "./Navbar";
import AIAssistantPopup from "../ai/AIAssistantPopup";
import CustomCursor from "./CustomCursor";
import ParticleField from "../home/ParticleField";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

function AppShell({ children }) {
  const [spot, setSpot] = useState({ x: 50, y: 20 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setSpot({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-base text-text-main selection:bg-brand-indigo/30 selection:text-white">
      <CustomCursor />
      
      {/* Background Effects */}
      <div className="pointer-events-none fixed inset-0 z-0 aurora-bg" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-hero-grid bg-[size:72px_72px] opacity-40" />
      <div className="pointer-events-none fixed inset-0 z-0 noise-overlay" />
      
      {/* Mouse Reactive Glow */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
        animate={{
          background: `radial-gradient(600px circle at ${spot.x}% ${spot.y}%, rgba(99,102,241,0.12), transparent 40%)`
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
