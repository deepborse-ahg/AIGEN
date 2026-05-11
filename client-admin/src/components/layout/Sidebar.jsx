import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/users", label: "Users" },
  { to: "/technicians", label: "Technicians" },
  { to: "/bookings", label: "Bookings" }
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
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
