import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

function ChatMessage({ message }) {
  const isUser = message.sender === "user";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-5 py-3 ${
          isUser
            ? "bg-brand-indigo/30 border border-brand-indigo/40 text-gray-900 dark:text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]"
            : "border border-black/5 dark:border-white/5 bg-surface/40 text-text-main backdrop-blur-md"
        }`}
      >
        <p className="text-sm leading-relaxed">{message.text}</p>
        <p className={`mt-2 text-[10px] font-medium uppercase tracking-[0.2em] ${isUser ? "text-brand-cyan/80" : "text-text-subtle"}`}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })}
        </p>
      </div>
    </motion.div>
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
    <div className="glass-panel relative overflow-hidden group p-6">
      <div className="absolute top-0 left-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
         <div className="w-32 h-32 rounded-full bg-brand-cyan blur-3xl"></div>
      </div>
      <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 z-10 flex flex-col h-[600px]">
        <div className="mb-6 flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Live Chat</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Booking conversation</h2>
          </div>
          <span className="flex items-center gap-2 rounded-full border border-status-success/30 bg-status-success/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-status-success shadow-[0_0_10px_rgba(16,185,129,0.1)]">
            <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse"></span>
            Online
          </span>
        </div>

        <div
          ref={containerRef}
          className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar"
        >
          {orderedMessages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
        </div>

        <form className="mt-6 flex flex-col gap-3 sm:flex-row pt-4 border-t border-black/5 dark:border-white/5" onSubmit={handleSubmit}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Type your message here..."
            className="glass-input flex-1"
          />
          <button
            type="submit"
            disabled={isSending}
            className="glass-button px-8 py-3 text-sm font-semibold text-text-main shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatBox;
