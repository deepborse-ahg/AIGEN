import Navbar from "./Navbar";
import AIAssistantPopup from "../ai/AIAssistantPopup";
import { useState } from "react";

function AppShell({ children }) {
  const [spot, setSpot] = useState({ x: 50, y: 20 });

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#09090b] text-white"
      onMouseMove={(e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        setSpot({ x, y });
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(124,58,237,0.22),_transparent_36%),radial-gradient(circle_at_top_right,_rgba(6,182,212,0.18),_transparent_34%),radial-gradient(circle_at_bottom,_rgba(139,92,246,0.14),_transparent_36%)]" />
      <div className="pointer-events-none absolute inset-0 bg-hero-grid bg-[size:72px_72px] opacity-[0.07]" />
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-300"
        style={{ background: `radial-gradient(480px circle at ${spot.x}% ${spot.y}%, rgba(139,92,246,0.18), transparent 60%)` }}
      />
      <Navbar />
      <main className="relative z-10 pt-24 sm:pt-28">{children}</main>
      <AIAssistantPopup />
    </div>
  );
}

export default AppShell;
