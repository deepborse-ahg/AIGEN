import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function DashboardLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-base px-4 py-4 text-slate-900 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.20),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.14),_transparent_30%),radial-gradient(circle_at_bottom,_rgba(103,232,249,0.18),_transparent_35%)]" />
      <div className="pointer-events-none fixed inset-0 bg-hero-grid bg-[size:72px_72px] opacity-[0.1]" />
      <div className="relative z-10 mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_1fr]">
        <Sidebar />
        <div className="space-y-6">
          <Topbar title={title} subtitle={subtitle} />
          {children}
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
