import { NavLink } from "react-router-dom";
import { clearStoredAuth } from "../../../services/authService";
import { motion } from "framer-motion";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/technicians", label: "Technicians" },
  { to: "/admin/bookings", label: "Bookings" }
];

function Sidebar() {
  return (
    <motion.aside 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass-panel p-4 sticky top-4 h-[calc(100vh-32px)] flex flex-col"
    >
      <div className="rounded-xl border border-black/5 dark:border-black/5 dark:border-white/[0.05] bg-surface/80 dark:bg-surface/80 dark:bg-surface/50 p-4 shadow-inner">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-premium border border-black/10 dark:border-white/10 shadow-glow">
            <span className="font-display text-lg font-bold text-text-main dark:text-gray-900 dark:text-white">G</span>
          </div>
          <div>
            <p className="font-display text-base font-bold text-text-main dark:text-gray-900 dark:text-white">GEN-SERV</p>
            <p className="text-[10px] uppercase tracking-widest text-brand-cyan">Admin Console</p>
          </div>
        </div>

        <nav className="mt-8 space-y-2 flex-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative block rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-brand-indigo/10 text-brand-indigo dark:text-gray-900 dark:text-white shadow-[inset_0_1px_0_rgba(0,0,0,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] border border-brand-indigo/30"
                    : "text-text-muted hover:bg-black/5 dark:hover:bg-black/5 dark:bg-white/5 hover:text-text-main dark:hover:text-gray-900 dark:text-white border border-transparent"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="admin-sidebar-active"
                      className="absolute inset-0 rounded-xl bg-brand-indigo/20 blur-sm"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto pt-4">
        <button
          onClick={() => {
            clearStoredAuth();
            window.location.href = "/";
          }}
          className="block w-full rounded-xl border border-status-error/20 bg-status-error/10 px-4 py-3 text-left text-sm font-semibold text-status-error transition-all duration-300 hover:bg-status-error/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]"
        >
          Log Out
        </button>
      </div>
    </motion.aside>
  );
}

export default Sidebar;
