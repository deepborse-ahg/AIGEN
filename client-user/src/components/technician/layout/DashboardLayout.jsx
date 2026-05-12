import { useEffect, useMemo, useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import CustomCursor from "../../layout/CustomCursor";
import { connectTechnicianRealtime } from "../../../services/technician/portalService";
import { RealtimeContext } from "../../../context/technician/RealtimeContext";
import { useTheme } from "../../../context/ThemeProvider";

function DashboardLayout({ title, subtitle, children }) {
  const [counters, setCounters] = useState({ pendingRequests: 0, activeJobs: 0, completedJobs: 0 });
  const [notificationCount, setNotificationCount] = useState(0);
  const [liveStatus, setLiveStatus] = useState("online");
  const { theme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia("(prefers-color-scheme: dark)").matches);

  useEffect(() => {
    const disconnect = connectTechnicianRealtime({
      onCounters: (payload) => setCounters(payload),
      onBookingRequest: () => setNotificationCount((value) => value + 1),
      onChatMessage: () => setNotificationCount((value) => value + 1),
      onBookingUpdated: () => setNotificationCount((value) => value + 1),
      onVerification: ({ status }) => {
        if (status !== "approved") {
          setLiveStatus("offline");
        }
      }
    });
    return disconnect;
  }, []);

  const realtimeValue = useMemo(
    () => ({ counters, notificationCount, liveStatus }),
    [counters, notificationCount, liveStatus]
  );

  return (
    <RealtimeContext.Provider value={realtimeValue}>
      <div className="min-h-screen bg-base px-4 py-4 text-text-main sm:px-6 lg:px-8 overflow-hidden relative selection:bg-brand-indigo/30 selection:text-gray-900 dark:text-white transition-colors duration-500">
        <CustomCursor />
        
        {/* Background Effects */}
        <div className={`pointer-events-none fixed inset-0 z-0 aurora-bg transition-opacity duration-700 ${isDark ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`pointer-events-none fixed inset-0 z-0 light-aurora-bg transition-opacity duration-700 ${isDark ? 'opacity-0' : 'opacity-100'}`} />
        
        <div className={`pointer-events-none fixed inset-0 z-0 bg-hero-grid bg-[size:72px_72px] transition-opacity duration-700 ${isDark ? 'opacity-40' : 'opacity-20'}`} />
        <div className={`pointer-events-none fixed inset-0 z-0 noise-overlay transition-opacity duration-700 ${isDark ? 'opacity-100' : 'opacity-60'}`} />

        <div className="relative z-10 mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_1fr]">
          <Sidebar />
          <div className="space-y-6">
            <Topbar title={title} subtitle={subtitle} />
            <main className="fade-up">{children}</main>
          </div>
        </div>
      </div>
    </RealtimeContext.Provider>
  );
}

export default DashboardLayout;
