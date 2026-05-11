import { useEffect, useState } from "react";

import StatsCard from "../../components/admin/dashboard/StatsCard";
import DashboardLayout from "../../components/admin/layout/DashboardLayout";
import { getAdminOverview } from "../../services/admin/adminService";
import { connectAdminRealtime } from "../../services/admin/realtimeService";

function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadOverview = () => getAdminOverview().then(setOverview).catch((error) => {
      setErrorMessage(error.response?.data?.message ?? "Unable to load admin overview.");
    });
    loadOverview();
    const disconnect = connectAdminRealtime({
      onAnalytics: loadOverview,
      onBookingUpdated: loadOverview,
      onTechnicianVerification: loadOverview
    });
    return disconnect;
  }, []);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Monitor marketplace health, operational load, and technician approval workflow from one control center."
    >
      {errorMessage ? (
        <div className="rounded-[28px] border border-rose-400/20 bg-rose-400/10 p-6 text-rose-100">
          {errorMessage}
        </div>
      ) : overview ? (
        <div className="grid gap-4 md:grid-cols-3">
          {overview.stats.map((item) => (
            <StatsCard key={item.label} label={item.label} value={item.value} hint={item.hint} />
          ))}
        </div>
      ) : null}
    </DashboardLayout>
  );
}

export default DashboardPage;
