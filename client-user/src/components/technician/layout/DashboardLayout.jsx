import { useEffect, useMemo, useState } from "react";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { connectTechnicianRealtime } from "../../../services/technician/portalService";
import { RealtimeContext } from "../../../context/technician/RealtimeContext";

function DashboardLayout({ title, subtitle, children }) {
  const [counters, setCounters] = useState({ pendingRequests: 0, activeJobs: 0, completedJobs: 0 });
  const [notificationCount, setNotificationCount] = useState(0);
  const [liveStatus, setLiveStatus] = useState("online");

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
    </RealtimeContext.Provider>
  );
}

export default DashboardLayout;
