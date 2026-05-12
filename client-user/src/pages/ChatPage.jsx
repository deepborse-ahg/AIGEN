import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import ChatBox from "../components/chat/ChatBox";
import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import { getBookingById } from "../services/bookingService";
import { connectBookingSocket, getChatMessages, sendChatMessage } from "../services/chatService";
import { buildUserAppUrl } from "../utils/appUrls";

const ShellComponent =
  typeof AppShell === "function"
    ? AppShell
    : ({ children }) => <div className="min-h-screen bg-base text-gray-900 dark:text-white">{children}</div>;
const ParticleComponent = typeof ParticleField === "function" ? ParticleField : () => null;
const ChatBoxComponent =
  typeof ChatBox === "function"
    ? ChatBox
    : ({ messages = [] }) => (
        <div className="glass-panel p-5">
          <div className="glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-5">
            <p className="text-gray-900 dark:text-white">Chat is loading in fallback mode.</p>
            <div className="mt-4 space-y-3">
              {messages.map((message, index) => (
                <div key={message.id ?? index} className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-3 text-sm text-text-muted">
                  {message.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

function ChatPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;
    let disconnectSocket;

    async function loadChat() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const [bookingData, chatMessages] = await Promise.all([
          getBookingById(id),
          getChatMessages(id)
        ]);

        if (isMounted) {
          setBooking(bookingData);
          setMessages(chatMessages);
          setIsLoading(false);
        }

        disconnectSocket = connectBookingSocket(
          id,
          (message) => {
            setMessages((current) =>
              current.some((entry) => entry.id === message.id) ? current : [...current, message]
            );
          },
          (updatedBooking) => {
            setBooking(updatedBooking);
          }
        );
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.response?.data?.message ?? "Unable to load chat.");
          setIsLoading(false);
        }
      }
    }

    loadChat();

    return () => {
      isMounted = false;
      disconnectSocket?.();
    };
  }, [id]);

  const handleSend = async (text) => {
    setIsSending(true);

    try {
      const message = await sendChatMessage(id, { text });
      setMessages((current) =>
        current.some((entry) => entry.id === message.id) ? current : [...current, message]
      );
      setIsSending(false);
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Unable to send message.");
      setIsSending(false);
    }
  };

  return (
    <ShellComponent>
      <section className="relative isolate px-4 py-12 sm:px-6 lg:px-8">
        <ParticleComponent />
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="mb-6 flex justify-end">
            <Link
              to={booking ? buildUserAppUrl(`/tracking/${booking.id}`) : buildUserAppUrl("/")}
              className="glass-button px-5 py-3 text-sm font-semibold text-text-main"
            >
              View tracking
            </Link>
          </div>

          {isLoading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 text-center">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Loading chat</p>
              <p className="mt-4 text-text-muted">Syncing the latest conversation history.</p>
            </motion.div>
          ) : errorMessage && !booking ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-status-error/20 bg-status-error/10 p-8 text-center">
              <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Chat unavailable</h1>
              <p className="mt-4 text-status-error">{errorMessage}</p>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
              <div className="glass-panel p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
                   <div className="w-32 h-32 rounded-full bg-brand-indigo blur-3xl"></div>
                </div>
                <div className="glass-card p-6 border-black/5 dark:border-white/[0.05] bg-surface/40 relative z-10">
                  <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">
                    Booking context
                  </p>
                  <h1 className="mt-4 font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                    {booking.technicianName}
                  </h1>
                  <p className="mt-2 text-sm text-text-subtle">{booking.technicianSpecialty}</p>

                  <div className="mt-6 space-y-4">
                    <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                      <p className="text-sm text-text-subtle">Current booking status</p>
                      <p className="mt-2 text-lg font-semibold capitalize text-brand-cyan">
                        {booking.status.replaceAll("_", " ")}
                      </p>
                    </div>
                    <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                      <p className="text-sm text-text-subtle">Issue summary</p>
                      <p className="mt-2 text-base leading-relaxed text-gray-900 dark:text-white">{booking.problem}</p>
                    </div>
                    <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-4">
                      <p className="text-sm text-text-subtle">Scheduled</p>
                      <p className="mt-2 text-base leading-relaxed text-gray-900 dark:text-white">{booking.scheduledFor}</p>
                    </div>
                  </div>

                  {errorMessage ? (
                    <div className="mt-4 rounded-xl border border-status-error/20 bg-status-error/10 px-4 py-3 text-sm text-status-error">
                      {errorMessage}
                    </div>
                  ) : null}
                </div>
              </div>

              <ChatBoxComponent messages={messages} onSend={handleSend} isSending={isSending} />
            </motion.div>
          )}
        </div>
      </section>
    </ShellComponent>
  );
}

export default ChatPage;
