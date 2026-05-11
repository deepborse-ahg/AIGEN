import { NavLink } from "react-router-dom";
import { clearStoredAuth } from "../../../services/authService";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/technicians", label: "Technicians" },
  { to: "/admin/bookings", label: "Bookings" }
];

function Sidebar() {
  return (
    <aside className="rounded-2xl border border-sky-200 bg-white/85 p-4 shadow-soft backdrop-blur">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-blue-600">
            <span className="font-display text-lg font-bold text-white">G</span>
          </div>
          <div>
            <p className="font-display text-lg font-bold text-slate-900">GEN-SERV</p>
            <p className="text-xs text-slate-600">Admin Console</p>
          </div>
        </div>

        <nav className="mt-8 space-y-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block rounded-2xl px-4 py-3 text-sm font-semibold transition duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-100 via-sky-100 to-blue-100 text-blue-700"
                    : "bg-slate-50 text-slate-700 hover:bg-sky-50 hover:text-blue-700"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <button
            onClick={() => {
              clearStoredAuth();
              window.location.href = "/";
            }}
            className="block w-full rounded-2xl bg-rose-50 px-4 py-3 text-left text-sm font-semibold text-rose-600 transition duration-300 hover:bg-rose-100"
          >
            Log Out
          </button>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
