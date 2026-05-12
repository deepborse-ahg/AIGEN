import { Link } from "react-router-dom";
import { getStoredAuth, clearStoredAuth } from "../../services/authService";
import { motion } from "framer-motion";
import ThemeToggle from "../ui/ThemeToggle";

const navItems = [
  { label: "Features", href: "#!" },
  { label: "Pricing", href: "#!" },
  { label: "FAQ", href: "#!" }
];

function Navbar() {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-6 sm:px-6 lg:px-8">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-black/5 dark:border-black/10 dark:border-white/10 bg-panel/60 px-5 py-3 shadow-soft backdrop-blur-xl"
      >
        <Link to="/" className="flex min-w-0 items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-premium border border-black/5 dark:border-black/10 dark:border-white/10 shadow-glow transition-transform duration-300 group-hover:scale-105">
            <span className="font-display text-lg font-bold text-text-main dark:text-gray-900 dark:text-white">G</span>
            <div className="absolute inset-0 rounded-xl bg-brand-indigo opacity-0 blur transition-opacity duration-300 group-hover:opacity-20" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold tracking-tight text-text-main group-hover:text-brand-indigo dark:group-hover:text-gray-900 dark:text-white transition-colors">GEN-SERV</p>
            <p className="truncate text-[10px] font-medium uppercase tracking-widest text-text-subtle">Operating System</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} className="text-sm font-medium text-text-muted transition-colors hover:text-text-main dark:hover:text-gray-900 dark:text-white relative group">
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-cyan transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {getStoredAuth() ? (
            <>
              {getStoredAuth().user.role !== "user" && (
                <Link
                  to={`/${getStoredAuth().user.role}/dashboard`}
                  className="glass-button px-4 py-2 text-sm font-medium"
                >
                  Dashboard
                </Link>
              )}
              <button
                onClick={() => {
                  clearStoredAuth();
                  window.location.href = "/";
                }}
                className="glass-button px-4 py-2 text-sm font-medium hover:bg-status-error/10 hover:text-status-error hover:border-status-error/30"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="glass-button px-5 py-2 text-sm font-medium"
              >
                Log In
              </Link>
              <Link
                to="/ai"
                className="relative overflow-hidden rounded-xl bg-brand-indigo dark:bg-white px-5 py-2 text-sm font-semibold text-gray-900 dark:text-white dark:text-base transition-transform hover:scale-105"
              >
                Start Free
                <div className="absolute inset-0 bg-gradient-to-r from-brand-indigo/20 to-brand-cyan/20 opacity-0 transition-opacity hover:opacity-100" />
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </header>
  );
}

export default Navbar;
