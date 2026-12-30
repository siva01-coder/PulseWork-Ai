import { useEffect, useRef, useState } from "react";
import {
  Bot,
  LoaderCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "cn";
import api from "@/services/api";

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Hi! I'm your InternTrack AI Copilot. Ask me about your tasks, deadlines, or internship milestones.",
};

const QUICK_PROMPTS = [
  "Which tasks should I prioritize first?",
  "Summarize my upcoming deadlines.",
  "How can I stay on track this week?",
];

export default function CopilotDrawer({ open, onOpenChange }) {
  const [message, setMessage] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([INITIAL_MESSAGE]);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (event) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  async function sendCopilotMessage(rawText) {
    const text = rawText.trim();
    if (!text || chatLoading) return;

    const previousMessages = chatMessages;
    setChatMessages([...previousMessages, { role: "user", content: text }]);
    setMessage("");
    setChatLoading(true);

    try {
      const response = await api.post("/api/ai/chat", {
        message: text,
        history: previousMessages,
      });

      setChatMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.data.reply || "I couldn't generate a response.",
        },
      ]);
    } catch (err) {
      setChatMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            err.response?.data?.message ||
            "I couldn't respond right now. Please try again.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    sendCopilotMessage(message);
  }

  function resetConversation() {
    if (chatLoading) return;
    setChatMessages([INITIAL_MESSAGE]);
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-5 sm:bottom-5">
      {open && (
        <section
          className="flex h-[min(560px,calc(100vh-110px))] w-[calc(100vw-32px)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-hairline bg-white shadow-[0_28px_70px_-16px_rgba(11,18,32,0.35)]"
          aria-label="InternTrack AI chat"
        >
          <header className="flex items-center justify-between bg-navy-950 px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-brand text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">InternTrack Copilot</p>
                <p className="flex items-center gap-1.5 text-xs text-[#6EE7B7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-brand" />
                  AI Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {chatMessages.length > 1 && (
                <button
                  type="button"
                  onClick={resetConversation}
                  disabled={chatLoading}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="rounded-xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="rounded-xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close AI chat"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto bg-canvas/70 px-4 py-4">
            <div className="space-y-3.5">
              {chatMessages.map((chatMessage, index) => (
                <div
                  key={`${chatMessage.role}-${index}`}
                  className={cn(
                    "flex",
                    chatMessage.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  )}
                >
                  {chatMessage.role === "assistant" && (
                    <div className="mt-1 mr-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-soft text-violet-brand">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                  )}

                  <p
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 whitespace-pre-wrap",
                      chatMessage.role === "user"
                        ? "rounded-br-sm bg-violet-brand text-white"
                        : "rounded-bl-sm border border-hairline bg-white text-ink shadow-2xs"
                    )}
                  >
                    {chatMessage.content}
                  </p>
                </div>
              ))}

              {chatLoading && (
                <div className="flex items-center gap-2 text-xs font-medium text-violet-brand">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Copilot is thinking...
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {chatMessages.length === 1 && !chatLoading && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendCopilotMessage(prompt)}
                    className="rounded-full border border-hairline bg-white px-3 py-1.5 text-[11px] font-medium text-ink-secondary transition hover:border-violet-brand/40 hover:text-violet-brand"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleFormSubmit}
            className="flex gap-2 border-t border-hairline bg-white p-3"
          >
            <input
              ref={inputRef}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about your tasks..."
              maxLength={2000}
              className="min-w-0 flex-1 rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-ink-muted focus:border-violet-brand focus:bg-white focus:ring-2 focus:ring-violet-brand/15"
            />

            <button
              type="submit"
              disabled={chatLoading || !message.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-brand text-white transition hover:bg-violet-brand-hover disabled:cursor-not-allowed disabled:opacity-45"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        className="group flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-950 text-white shadow-[0_18px_36px_-10px_rgba(11,18,32,0.45)] ring-1 ring-white/15 transition duration-300 hover:-translate-y-1 hover:bg-violet-brand"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <Bot className="h-6 w-6 transition group-hover:rotate-6" />
        )}
      </button>
    </div>
  );
}
