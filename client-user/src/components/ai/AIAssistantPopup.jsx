import { useMemo, useState } from "react";

import { askAssistant } from "../../services/aiService";

function AIAssistantPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const historyPayload = useMemo(
    () => messages.map((message) => ({ role: message.role, content: message.content })),
    [messages]
  );

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = { role: "user", content: input.trim() };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);
    try {
      const result = await askAssistant(userMessage.content, historyPayload);
      setMessages((current) => [...current, { role: "assistant", content: result.reply }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: "Assistant is temporarily unavailable. Please try again." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        className="fixed bottom-5 right-5 z-40 rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-5 py-3 text-sm font-semibold text-gray-900 dark:text-white shadow-glow"
      >
        AI Assistant
      </button>
      {isOpen ? (
        <div className="fixed bottom-20 right-5 z-40 w-[90vw] max-w-md rounded-2xl border border-black/10 dark:border-white/10 bg-slate-900/95 p-4 shadow-soft backdrop-blur-xl">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">GEN-SERV Assistant</p>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`rounded-xl px-3 py-2 text-sm ${
                  message.role === "user" ? "bg-brand-blue/30 text-gray-900 dark:text-white" : "bg-black/10 dark:bg-white/10 text-slate-100"
                }`}
              >
                {message.content}
              </div>
            ))}
            {isLoading ? <p className="text-xs text-slate-400">Assistant is typing...</p> : null}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask booking or service question..."
              className="flex-1 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
            <button
              type="button"
              onClick={handleSend}
              className="rounded-xl bg-brand-blue px-3 py-2 text-sm font-semibold text-gray-900 dark:text-white"
            >
              Send
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default AIAssistantPopup;
