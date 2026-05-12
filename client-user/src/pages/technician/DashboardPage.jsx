import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import StatCard from "../../components/technician/dashboard/StatCard";
import DashboardLayout from "../../components/technician/layout/DashboardLayout";
import { getDashboardSummary } from "../../services/technician/portalService";

function DashboardPage() {
  const [data, setData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    getDashboardSummary().then(setData).catch((error) => {
      setErrorMessage(error.response?.data?.message ?? "Unable to load dashboard.");
    });
  }, []);

  return (
    <DashboardLayout
      title="Technician Dashboard"
      subtitle="Track today’s opportunities, active jobs, earnings, and customer activity from one operational hub."
    >
      {errorMessage ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-status-error/20 bg-status-error/10 p-6 text-status-error shadow-[0_0_15px_rgba(239,68,68,0.1)]"
        >
          {errorMessage}
        </motion.div>
      ) : data ? (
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
        >
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Requests today" value={data.summary.requestsToday} hint="New leads waiting for action" />
            <StatCard label="Active jobs" value={data.summary.activeJobs} hint="Jobs currently in motion" />
            <StatCard label="Completion rate" value={data.summary.completionRate} hint="Rolling 30-day service quality" />
            <StatCard label="This month" value={data.summary.earningsThisMonth} hint="Gross earnings before payout" />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <motion.div 
              whileHover={{ scale: 1.01 }}
              className="glass-panel p-6 overflow-hidden relative group"
            >
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
                 <div className="w-32 h-32 rounded-full bg-brand-cyan blur-3xl"></div>
              </div>
              <div className="glass-card p-6 border-black/5 dark:border-white/[0.05] bg-brand-indigo/5 relative z-10">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-brand-cyan">Performance snapshot</p>
                <h2 className="mt-4 font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{data.summary.technicianName}</h2>
                <p className="mt-4 text-base leading-relaxed text-text-muted">
                  Your dashboard prioritizes response speed, schedule health, and revenue visibility so you can move from incoming request to completed job without friction.
                </p>
              </div>
            </motion.div>

            <div className="grid gap-6">
              {data.earningsBreakdown.map((item) => (
                <StatCard key={item.label} label={item.label} value={item.value} hint="Updated from the current payout cycle" />
              ))}
            </div>
          </div>
        </motion.div>
      ) : null}
    </DashboardLayout>
  );
}

export default DashboardPage;
