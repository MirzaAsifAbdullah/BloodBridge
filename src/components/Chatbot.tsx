"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AlertCircle,
  Bot,
  Droplets,
  Loader2,
  MessageCircle,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type ChatbotResponse = {
  reply: string;
};

const MAX_MESSAGE_LENGTH = 1000;

const WELCOME_MESSAGE =
  "Hi! I'm BloodBridge AI Assistant. I can help you learn about blood donation eligibility, preparation, the donation process, blood groups, aftercare, and more. What would you like to know?";

const createMessageId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const container = messagesContainerRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [isOpen, messages, sending, error]);

  const handleSend = async () => {
    const message = input.trim();

    if (!message || sending) return;

    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: "user",
      content: message,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setError("");
    setSending(true);

    try {
      const data = await apiRequest<ChatbotResponse>("/chatbot", {
        method: "POST",
        auth: false,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const reply = typeof data?.reply === "string" ? data.reply.trim() : "";

      if (!reply) {
        throw new Error("The AI assistant did not return a response.");
      }

      setMessages((current) => [
        ...current,
        {
          id: createMessageId(),
          role: "assistant",
          content: reply,
        },
      ]);
    } catch (err) {
      const friendlyMessage =
        err instanceof ApiError
          ? err.message
          : "Sorry, I couldn't connect to the AI assistant. Please check your connection and try again.";

      setError(friendlyMessage);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSend();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      if (event.nativeEvent.isComposing) return;

      event.preventDefault();
      void handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setInput("");
    setError("");
  };

  const canSend = input.trim().length > 0 && !sending;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {isOpen && (
        <section
          aria-label="BloodBridge AI Assistant chat"
          className="flex h-[min(600px,calc(100dvh-7.5rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-red-100 bg-white shadow-2xl shadow-red-950/20"
        >
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                <Droplets className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">
                  BloodBridge AI Assistant
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-red-100">
                  <span className="h-2 w-2 rounded-full bg-emerald-300 ring-2 ring-emerald-300/30" />
                  Online
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearChat}
                disabled={messages.length === 0 && !error}
                aria-label="Clear chat"
                title="Clear chat"
                className="h-8 px-2 text-xs text-white hover:bg-white/15 hover:text-white disabled:text-red-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear Chat</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="text-white hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div
            ref={messagesContainerRef}
            className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-red-50/50 via-white to-white px-4 py-4"
            aria-live="polite"
          >
            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Bot className="h-4 w-4" />
              </span>
              <div className="max-w-[82%] rounded-2xl rounded-bl-md border border-red-100 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-gray-800 shadow-sm">
                {WELCOME_MESSAGE}
              </div>
            </div>

            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={`flex gap-2 ${
                    isUser ? "justify-end" : "items-start justify-start"
                  }`}
                >
                  {!isUser && (
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                      <Bot className="h-4 w-4" />
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? "rounded-br-md bg-red-600 text-white shadow-sm shadow-red-200"
                        : "rounded-bl-md border border-red-100 bg-white text-gray-800 shadow-sm"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <Bot className="h-4 w-4" />
                </span>
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-red-100 bg-white px-3.5 py-2.5 text-sm text-gray-600 shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                </span>
                <div className="max-w-[82%] rounded-2xl rounded-bl-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm leading-relaxed text-red-700">
                  {error}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-red-100 bg-white p-3"
          >
            <div className="flex items-end gap-2 rounded-xl border border-red-100 bg-red-50/40 p-1.5 focus-within:border-red-300 focus-within:ring-2 focus-within:ring-red-100">
              <Textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about blood donation..."
                maxLength={MAX_MESSAGE_LENGTH}
                rows={1}
                disabled={sending}
                autoFocus
                aria-label="Chat message"
                className="max-h-28 min-h-9 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:ring-0"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!canSend}
                aria-label="Send message"
                className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 disabled:opacity-50"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="mt-2 text-center text-[10px] text-gray-400">
              Educational information only. Not a substitute for medical advice.
            </p>
          </form>
        </section>
      )}

      <Button
        type="button"
        size="icon"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={
          isOpen ? "Close BloodBridge AI Assistant" : "Open BloodBridge AI Assistant"
        }
        aria-expanded={isOpen}
        className="h-14 w-14 rounded-full bg-gradient-to-br from-red-600 to-red-500 text-white shadow-lg shadow-red-300/60 hover:from-red-700 hover:to-red-600"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </Button>
    </div>
  );
};

export default Chatbot;
