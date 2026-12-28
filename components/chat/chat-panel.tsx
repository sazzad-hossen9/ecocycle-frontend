"use client";

import { Loader2, RefreshCw, Send, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { publicCatalogApi, type ChatMessage } from "@/lib/api/public";
import { cn } from "@/lib/utils";

const STARTER_PROMPTS = [
  "How should I prepare plastic bottles before recycling?",
  "How does the EcoCycle pickup process work?",
  "How are paper, glass, and metal recycled?",
];

interface ChatPanelProps {
  className?: string;
  onClose?: () => void;
}

function formatChatError(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === "AbortError" || err.name === "TimeoutError") {
      return "The assistant took too long to respond. Please try again.";
    }
    return err.message;
  }
  return "The assistant could not respond. Try again.";
}

export function ChatPanel({ className, onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    publicCatalogApi
      .getAiStatus()
      .then((res) => {
        if (active) setConfigured(Boolean(res.configured));
      })
      .catch(() => {
        if (active) setConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user" as const, content: text },
    ].slice(-20);

    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await publicCatalogApi.sendChat(nextMessages);
      setMessages((prev) => [
        ...prev,
        { role: "model", content: res.message },
      ]);
    } catch (err) {
      setError(formatChatError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    const lastUser = messages[messages.length - 1];
    if (!lastUser || lastUser.role !== "user" || loading) return;
    setError(null);
    setLoading(true);
    publicCatalogApi
      .sendChat(messages)
      .then((res) => {
        setMessages((prev) => [
          ...prev,
          { role: "model", content: res.message },
        ]);
      })
      .catch((err: unknown) => {
        setError(formatChatError(err));
      })
      .finally(() => setLoading(false));
  };

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl dark:shadow-[0_20px_48px_-14px_rgba(0,0,0,0.8)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 bg-[var(--sidebar-bg)] px-4 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22c55e]/20 text-[#4ade80]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">
              EcoCycle Assistant
            </p>
            <p className="text-xs text-[#b9d4c6]">
              Recycling &amp; pickup guide
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close EcoCycle Assistant"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--background)] px-4 py-4 text-sm">
        {messages.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="leading-relaxed text-[var(--muted-foreground)]">
              Ask about waste categories, how materials are recycled, or how
              EcoCycle pickups work. Personal requests and payments are only
              visible inside your Customer Dashboard.
            </p>
            <div className="flex flex-col gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={configured === false}
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--muted)]/40 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={`${msg.role}-${idx}`}
              className={cn(
                "flex",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed",
                  msg.role === "user"
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                )}
              >
                {msg.role === "model" ? (
                  <div className="space-y-1.5 [&_li]:ml-4 [&_li]:list-disc [&_p]:leading-relaxed [&_strong]:font-semibold">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--muted-foreground)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--primary)]" aria-hidden="true" />
              Thinking...
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--danger)]/25 bg-[var(--danger-surface)] px-3 py-2 text-xs text-[var(--danger)]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {configured === false && (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--muted-foreground)]">
            AI Assistant is currently unavailable until Gemini backend
            credentials are configured.
          </p>
        )}

        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={1500}
          disabled={loading || configured === false}
          placeholder="Ask a recycling question..."
          aria-label="Message EcoCycle Assistant"
          className="h-10 min-w-0 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:opacity-60"
        />
        <Button
          type="submit"
          size="sm"
          disabled={loading || configured === false || input.trim().length === 0}
          aria-label="Send message"
          className="h-10 px-3"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}
