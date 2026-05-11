import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ChatBox from "../components/chat/ChatBox";
import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import { getBookingById } from "../services/bookingService";
import { connectBookingSocket, getChatMessages, sendChatMessage } from "../services/chatService";
import { buildUserAppUrl } from "../utils/appUrls";

const ShellComponent =
  typeof AppShell === "function"
    ? AppShell
    : ({ children }) => <div className="min-h-screen bg-base text-white">{children}</div>;
const ParticleComponent = typeof ParticleField === "function" ? ParticleField : () => null;
const ChatBoxComponent =
  typeof ChatBox === "function"
    ? ChatBox
    : ({ messages = [] }) => (
        <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
          <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-5">
            <p className="text-white">Chat is loading in fallback mode.</p>
            <div className="mt-4 space-y-3">
              {messages.map((message, index) => (
                <div key={message.id ?? index} className="rounded-[20px] border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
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
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex justify-end">
            <Link
              to={booking ? buildUserAppUrl(`/tracking/${booking.id}`) : buildUserAppUrl("/")}
              className="inline-flex rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.03] hover:bg-white/10"
            >
              View tracking
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-[32px] border border-white/10 bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <p className="text-sm uppercase tracking-[0.24em] text-brand-blue">Loading chat</p>
              <p className="mt-4 text-slate-300">Syncing the latest conversation history.</p>
            </div>
          ) : errorMessage && !booking ? (
            <div className="rounded-[32px] border border-rose-400/20 bg-rose-400/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <h1 className="font-display text-3xl font-bold text-white">Chat unavailable</h1>
              <p className="mt-4 text-rose-100">{errorMessage}</p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
              <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6">
                  <p className="text-xs uppercase tracking-[0.24em] text-brand-blue">
                    Booking context
                  </p>
                  <h1 className="mt-4 font-display text-3xl font-bold text-white">
                    {booking.technicianName}
                  </h1>
                  <p className="mt-2 text-sm text-slate-400">{booking.technicianSpecialty}</p>

                  <div className="mt-6 space-y-4">
                    <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                      <p className="text-sm text-slate-400">Current booking status</p>
                      <p className="mt-2 text-lg font-semibold capitalize text-white">
                        {booking.status.replaceAll("_", " ")}
                      </p>
                    </div>
                    <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                      <p className="text-sm text-slate-400">Issue summary</p>
                      <p className="mt-2 text-base leading-7 text-white">{booking.problem}</p>
                    </div>
                    <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                      <p className="text-sm text-slate-400">Scheduled</p>
                      <p className="mt-2 text-base leading-7 text-white">{booking.scheduledFor}</p>
                    </div>
                  </div>

                  {errorMessage ? (
                    <div className="mt-4 rounded-[20px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                      {errorMessage}
                    </div>
                  ) : null}
                </div>
              </div>

              <ChatBoxComponent messages={messages} onSend={handleSend} isSending={isSending} />
            </div>
          )}
        </div>
      </section>
    </ShellComponent>
  );
}

export default ChatPage;
