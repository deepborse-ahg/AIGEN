import { useEffect, useState } from "react";

import RequestCard from "../../components/technician/dashboard/RequestCard";
import DashboardLayout from "../../components/technician/layout/DashboardLayout";
import { connectTechnicianRealtime, getRequests, updateRequestDecision } from "../../services/technician/portalService";

function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let mounted = true;
    let disconnect = () => {};

    async function loadRequests() {
      try {
        const data = await getRequests();
        if (mounted) {
          setRequests(data);
          setIsLoading(false);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error.response?.data?.message ?? "Unable to load requests.");
          setIsLoading(false);
        }
      }
    }

    loadRequests();
    disconnect = connectTechnicianRealtime({
      onBookingRequest: loadRequests,
      onBookingUpdated: loadRequests
    });

    return () => {
      mounted = false;
      disconnect();
    };
  }, []);

  const handleDecision = async (requestId, decision) => {
    try {
      await updateRequestDecision(requestId, decision);
      setRequests((current) => current.filter((request) => request.id !== requestId));
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Unable to update request.");
    }
  };

  return (
    <DashboardLayout
      title="Incoming Requests"
      subtitle="Review new customer bookings, assess fit quickly, and accept or reject without leaving the technician console."
    >
      <div className="space-y-5">
        {isLoading ? (
          <div className="rounded-[28px] border border-black/10 dark:border-white/10 bg-black/10 dark:bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
            <p className="text-gray-900 dark:text-white">Loading incoming requests...</p>
          </div>
        ) : null}
        {requests.map((request) => (
          <RequestCard key={request.id} request={request} onDecision={handleDecision} />
        ))}
        {!isLoading && !requests.length ? (
          <div className="rounded-[28px] border border-black/10 dark:border-white/10 bg-black/10 dark:bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
            <p className="text-gray-900 dark:text-white">No pending requests right now.</p>
          </div>
        ) : null}
        {errorMessage ? (
          <div className="rounded-[24px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}

export default RequestsPage;
