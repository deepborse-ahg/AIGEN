import { useEffect, useState } from "react";

import DashboardLayout from "../../components/technician/layout/DashboardLayout";
import { getDashboardSummary } from "../../services/technician/portalService";

function EarningsPage() {
  const [data, setData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    getDashboardSummary().then(setData).catch((error) => {
      setErrorMessage(error.response?.data?.message ?? "Unable to load earnings.");
    });
  }, []);

  return (
    <DashboardLayout
      title="Earnings"
      subtitle="Monitor payout momentum, completed work value, and near-term revenue visibility."
    >
      {errorMessage ? (
        <div className="rounded-[28px] border border-rose-400/20 bg-rose-400/10 p-6 text-rose-100">
          {errorMessage}
        </div>
      ) : data ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[30px] border border-black/10 dark:border-white/10 bg-black/10 dark:bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
            <div className="rounded-[26px] border border-black/10 dark:border-white/10 bg-slate-950/45 p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-brand-blue">Monthly gross</p>
              <p className="mt-4 font-display text-5xl font-bold text-gray-900 dark:text-white">{data.summary.earningsThisMonth}</p>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                Revenue is trending steadily this month with strong conversion from urgent bookings and a healthy average ticket.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {data.earningsBreakdown.map((item) => (
              <div key={item.label} className="rounded-[28px] border border-black/10 dark:border-white/10 bg-black/10 dark:bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
                <div className="rounded-[24px] border border-black/10 dark:border-white/10 bg-slate-950/45 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                  <p className="mt-3 text-3xl font-semibold text-gray-900 dark:text-white">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
}

export default EarningsPage;
