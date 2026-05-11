import { useEffect, useMemo, useRef, useState } from "react";

function ChatMessage({ message }) {
  const isUser = message.sender === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-soft ${
          isUser
            ? "bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-white"
            : "border border-slate-200 bg-slate-50 text-slate-800"
        }`}
      >
        <p className="text-sm leading-7">{message.text}</p>
        <p className={`mt-2 text-[11px] uppercase tracking-[0.14em] ${isUser ? "text-white/80" : "text-slate-500"}`}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })}
        </p>
      </div>
    </div>
  );
}

function ChatBox({ messages, onSend, isSending }) {
  const [draft, setDraft] = useState("");
  const containerRef = useRef(null);
  const orderedMessages = useMemo(() => [...messages], [messages]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [orderedMessages]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!draft.trim() || isSending) {
      return;
    }

    onSend(draft.trim());
    setDraft("");
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-soft backdrop-blur">
      <div className="relative rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-blue-600">Live Chat</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Booking conversation</h2>
          </div>
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            Online
          </span>
        </div>

        <div
          ref={containerRef}
          className="h-[420px] space-y-4 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          {orderedMessages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
        </div>

        <form className="mt-5 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Type your message here..."
            className="flex-1 rounded-full border border-slate-300 bg-white px-5 py-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
          />
          <button
            type="submit"
            disabled={isSending}
            className="rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 px-6 py-4 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-75"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatBox;
