import { useEffect, useState } from "react";
import { motion } from "framer-motion";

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
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-status-error/20 bg-status-error/10 p-6 text-status-error shadow-[0_0_15px_rgba(239,68,68,0.1)]"
        >
          {errorMessage}
        </motion.div>
      ) : overview ? (
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.1 }
            }
          }}
          className="grid gap-6 md:grid-cols-3"
        >
          {overview.stats.map((item) => (
            <StatsCard key={item.label} label={item.label} value={item.value} hint={item.hint} />
          ))}
        </motion.div>
      ) : null}
    </DashboardLayout>
  );
}

export default DashboardPage;
