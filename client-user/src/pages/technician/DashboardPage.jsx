import { useEffect, useState } from "react";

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
        <div className="rounded-[28px] border border-rose-400/20 bg-rose-400/10 p-6 text-rose-100">
          {errorMessage}
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Requests today" value={data.summary.requestsToday} hint="New leads waiting for action" />
            <StatCard label="Active jobs" value={data.summary.activeJobs} hint="Jobs currently in motion" />
            <StatCard label="Completion rate" value={data.summary.completionRate} hint="Rolling 30-day service quality" />
            <StatCard label="This month" value={data.summary.earningsThisMonth} hint="Gross earnings before payout" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[30px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
              <div className="rounded-[26px] border border-white/10 bg-slate-950/45 p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-brand-blue">Performance snapshot</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">{data.summary.technicianName}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  Your dashboard prioritizes response speed, schedule health, and revenue visibility so you can move from incoming request to completed job without friction.
                </p>
              </div>
            </div>

            <div className="grid gap-4">
              {data.earningsBreakdown.map((item) => (
                <StatCard key={item.label} label={item.label} value={item.value} hint="Updated from the current payout cycle" />
              ))}
            </div>
          </div>
        </>
      ) : null}
    </DashboardLayout>
  );
}

export default DashboardPage;
