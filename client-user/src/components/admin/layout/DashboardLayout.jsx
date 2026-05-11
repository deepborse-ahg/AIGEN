import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import CustomCursor from "../../layout/CustomCursor";

function DashboardLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-base px-4 py-4 text-text-main sm:px-6 lg:px-8 overflow-hidden relative selection:bg-brand-indigo/30 selection:text-white">
      <CustomCursor />
      <div className="pointer-events-none fixed inset-0 z-0 aurora-bg" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-hero-grid bg-[size:72px_72px] opacity-20" />
      <div className="pointer-events-none fixed inset-0 z-0 noise-overlay" />
      
      <div className="relative z-10 mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_1fr]">
        <Sidebar />
        <div className="space-y-6">
          <Topbar title={title} subtitle={subtitle} />
          <main className="fade-up">{children}</main>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
