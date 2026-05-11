import { Link } from "react-router-dom";
import { getStoredAuth, clearStoredAuth } from "../../services/authService";

const navItems = [
  { label: "Features", href: "#!" },
  { label: "Pricing", href: "#!" },
  { label: "FAQ", href: "#!" }
];

function Navbar() {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#09090b]/70 px-5 py-3 shadow-soft backdrop-blur-xl">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-soft">
            <span className="font-display text-lg font-bold text-white">G</span>
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold tracking-[0.04em] text-white">GEN-SERV</p>
            <p className="truncate text-xs uppercase tracking-[0.16em] text-zinc-400">AI service marketplace</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} className="text-sm font-semibold text-zinc-300 transition hover:text-cyan-300">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {getStoredAuth() ? (
            <>
              {getStoredAuth().user.role !== "user" && (
                <Link
                  to={`/${getStoredAuth().user.role}/dashboard`}
                  className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Dashboard
                </Link>
              )}
              <button
                onClick={() => {
                  clearStoredAuth();
                  window.location.href = "/";
                }}
                className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Log In
              </Link>
              <Link
                to="/ai"
                className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
              >
                Start
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
