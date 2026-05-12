import { useEffect, useState } from "react";

import ChatBox from "../../components/technician/chat/ChatBox";
import JobCard from "../../components/technician/dashboard/JobCard";
import DashboardLayout from "../../components/technician/layout/DashboardLayout";
import {
  connectBookingSocket,
  getActiveJobs,
  getChatMessages,
  sendChatMessage,
  updateJobStatus
} from "../../services/technician/portalService";

function ActiveJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadJobs() {
      try {
        const data = await getActiveJobs();
        if (mounted) {
          setJobs(data);
          setSelectedJobId(data[0]?.bookingId ?? null);
          setIsLoading(false);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error.response?.data?.message ?? "Unable to load active jobs.");
          setIsLoading(false);
        }
      }
    }

    loadJobs();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let disconnectSocket;
    let disconnectLive = () => {};

    async function loadChat() {
      if (!selectedJobId) {
        setMessages([]);
        return;
      }

      try {
        const chatMessages = await getChatMessages(selectedJobId);
        setMessages(chatMessages);

        disconnectSocket = connectBookingSocket(
          selectedJobId,
          (message) => {
            setMessages((current) =>
              current.some((entry) => entry.id === message.id) ? current : [...current, message]
            );
          },
          (updatedBooking) => {
            setJobs((current) =>
              current.map((job) =>
                job.bookingId === updatedBooking.id
                  ? {
                      ...job,
                      status: updatedBooking.status,
                      price: updatedBooking.finalPrice
                        ? `${updatedBooking.finalPrice} final quote`
                        : job.price
                    }
                  : job
              )
            );
          }
        );
        disconnectLive = connectBookingSocket(
          selectedJobId,
          () => {},
          () => {
            getActiveJobs().then((data) => setJobs(data)).catch(() => {});
          }
        );
      } catch (error) {
        setErrorMessage(error.response?.data?.message ?? "Unable to load chat.");
      }
    }

    loadChat();

    return () => {
      disconnectSocket?.();
      disconnectLive?.();
    };
  }, [selectedJobId]);

  const handleUpdateStatus = async (jobId, status) => {
    try {
      const updated = await updateJobStatus(jobId, status);
      setJobs((current) => current.map((job) => (job.id === jobId ? updated : job)));
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Unable to update job status.");
    }
  };

  const handleSend = async (text) => {
    if (!selectedJobId) {
      return;
    }

    setIsSending(true);
    try {
      const message = await sendChatMessage(selectedJobId, text);
      setMessages((current) =>
        current.some((entry) => entry.id === message.id) ? current : [...current, message]
      );
      setIsSending(false);
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Unable to send message.");
      setIsSending(false);
    }
  };

  const selectedJob = jobs.find((job) => job.bookingId === selectedJobId) ?? null;

  return (
    <DashboardLayout
      title="Active Jobs"
      subtitle="Manage work already in progress, keep customers updated, and move jobs through the final service states."
    >
      {isLoading ? (
        <div className="rounded-[28px] border border-black/10 dark:border-white/10 bg-black/10 dark:bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
          <p className="text-gray-900 dark:text-white">Loading active jobs...</p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <div className="space-y-5">
            {jobs.map((job) => (
              <div key={job.id} onClick={() => setSelectedJobId(job.bookingId)} className="cursor-pointer">
                <JobCard job={job} onUpdateStatus={handleUpdateStatus} />
              </div>
            ))}
            {errorMessage ? (
              <div className="rounded-[24px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                {errorMessage}
              </div>
            ) : null}
          </div>
          <ChatBox
            bookingId={selectedJob?.bookingId}
            customerName={selectedJob?.customerName}
            messages={messages}
            onSend={handleSend}
            isSending={isSending}
          />
        </div>
      )}
    </DashboardLayout>
  );
}

export default ActiveJobsPage;
