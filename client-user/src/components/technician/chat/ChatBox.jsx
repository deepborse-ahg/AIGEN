import { useEffect, useRef, useState } from "react";

function ChatBubble({ message }) {
  const isTechnician = message.sender === "technician";

  return (
    <div className={`flex ${isTechnician ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isTechnician
            ? "bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-gray-900 dark:text-white"
            : "border border-slate-200 bg-slate-50 text-slate-800"
        }`}
      >
        <p className="text-sm leading-7">{message.text}</p>
        <p className={`mt-2 text-[11px] uppercase tracking-[0.14em] ${isTechnician ? "text-gray-900 dark:text-white/80" : "text-slate-500"}`}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })}
        </p>
      </div>
    </div>
  );
}

function ChatBox({ bookingId, customerName, messages, onSend, isSending }) {
  const [draft, setDraft] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!draft.trim() || !bookingId || isSending) {
      return;
    }

    onSend(draft.trim());
    setDraft("");
  };

  return (
    <div className="rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-soft backdrop-blur">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-blue-600">Customer Chat</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900">
              {customerName ? `Conversation with ${customerName}` : "Select a job"}
            </h3>
          </div>
        </div>

        <div ref={containerRef} className="h-[320px] space-y-4 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}
          {!messages.length ? (
            <p className="text-sm text-slate-500">No messages yet for this booking.</p>
          ) : null}
        </div>

        <form className="mt-4 flex gap-3" onSubmit={handleSubmit}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Reply to customer..."
            className="flex-1 rounded-full border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-sky-400"
          />
          <button
            type="submit"
            disabled={!bookingId || isSending}
            className="rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 px-5 py-3 text-sm font-semibold text-gray-900 dark:text-white shadow-soft disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatBox;
