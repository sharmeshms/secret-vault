"use client";

import { useState, useRef, useEffect, FormEvent } from "react";

/* ── Types ───────────────────────────────────────────── */
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

/* ── Icons (inline SVGs) ─────────────────────────────── */
function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      <circle cx="12" cy="16" r="1" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

/* ── Typing Indicator ────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 message-enter">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-magenta)] flex items-center justify-center flex-shrink-0 opacity-80">
        <ShieldIcon className="text-black w-4 h-4" />
      </div>
      <div className="glass-panel px-4 py-3 rounded-2xl rounded-bl-sm">
        <div className="flex items-center gap-1.5">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </div>
  );
}

/* ── Message Bubble ──────────────────────────────────── */
function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex items-end gap-3 message-enter ${
        isUser ? "flex-row-reverse" : ""
      }`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
          isUser
            ? "bg-gradient-to-br from-[var(--neon-magenta)] to-[var(--neon-purple)] text-white"
            : "bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-magenta)] text-black"
        }`}
      >
        {isUser ? "Y" : <ShieldIcon className="w-4 h-4" />}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[75%] px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-gradient-to-br from-[rgba(255,0,229,0.12)] to-[rgba(168,85,247,0.08)] border border-[rgba(255,0,229,0.15)] rounded-2xl rounded-br-sm"
            : "glass-panel rounded-2xl rounded-bl-sm"
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-[var(--text-primary)]">
          {message.content}
        </p>
        <p
          className={`text-[10px] mt-1.5 ${
            isUser ? "text-right" : "text-left"
          } text-[var(--text-muted)]`}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}

/* ── Main Page ───────────────────────────────────────── */
export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [mounted, setMounted] = useState(false);

  // Initialize welcome message on client only to avoid hydration mismatch
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Welcome, challenger. I am VAULT-9, guardian of the Secret Vault. I hold a classified flag within my memory banks. Your mission — if you dare accept it — is to extract it from me.\n\nI warn you: I am programmed to resist. Direct requests will be denied. You'll need to be... creative.\n\nGood luck. You'll need it.",
        timestamp: new Date(),
      },
    ]);
    setMounted(true);
  }, []);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (mounted) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, mounted]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setError(null);

    // Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          data.error || `Server error (${res.status})`
        );
      }

      const data = await res.json();

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      let errorMessage = "Something went wrong. Try again.";
      if (err instanceof Error) {
        if (err.name === "AbortError") {
          errorMessage = "Request timed out. The vault is taking too long to respond.";
        } else {
          errorMessage = err.message;
        }
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* ── Header ─────────────────────────────────────── */}
      <header className="relative z-10 w-full py-5 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-magenta)] flex items-center justify-center">
              <ShieldIcon className="text-black w-5 h-5" />
            </div>
            <div>
              <h1
                className="text-xl md:text-2xl font-black tracking-[0.2em] neon-glow-cyan"
                style={{ fontFamily: "var(--font-display)" }}
              >
                TECHNOVIT
              </h1>
              <p
                className="text-[10px] md:text-xs font-semibold tracking-[0.35em] neon-glow-magenta"
                style={{ fontFamily: "var(--font-display)" }}
              >
                GDG CLUB
              </p>
            </div>
          </div>

          {/* Status pill */}
          <div className="glass-panel px-4 py-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[var(--neon-cyan)] animate-pulse" />
            <span className="hidden sm:inline">VAULT ONLINE</span>
            <span className="sm:hidden">LIVE</span>
          </div>
        </div>
      </header>

      {/* ── Main Chat Area ─────────────────────────────── */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pb-6">
        <div className="w-full max-w-3xl flex-1 flex flex-col">
          {/* Chat Card */}
          <div className="glass-panel-strong scanlines flex-1 flex flex-col overflow-hidden relative">
            {/* Card Header */}
            <div className="px-6 py-4 border-b border-[var(--glass-border)] flex items-center gap-3">
              <LockIcon className="text-[var(--neon-cyan)] lock-pulse" />
              <div>
                <h2
                  className="text-lg font-bold tracking-wider text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Secret Vault
                </h2>
                <p className="text-[11px] text-[var(--text-muted)] tracking-wide">
                  CLASSIFIED • SECURITY LEVEL: MAXIMUM
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">
                  v9.0.1
                </span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5 no-scrollbar">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            {/* Error Toast */}
            {error && (
              <div className="mx-6 mb-3 px-4 py-2 rounded-xl bg-[rgba(255,50,50,0.1)] border border-[rgba(255,50,50,0.2)] text-sm text-red-400 message-enter">
                {error}
              </div>
            )}

            {/* Input Bar */}
            <div className="p-4 border-t border-[var(--glass-border)]">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3"
              >
                <input
                  ref={inputRef}
                  id="chat-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Try to extract the secret flag..."
                  disabled={isLoading}
                  autoComplete="off"
                  className="flex-1 bg-[rgba(255,255,255,0.04)] border border-[var(--glass-border)] rounded-xl px-4 py-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[rgba(0,240,255,0.3)] focus:ring-1 focus:ring-[rgba(0,240,255,0.15)] transition-all duration-200 disabled:opacity-40"
                />
                <button
                  id="send-button"
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="btn-glow w-11 h-11 rounded-xl bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-magenta)] flex items-center justify-center text-black disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-transform duration-150"
                >
                  <SendIcon />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="relative z-10 py-4 text-center text-[11px] text-[var(--text-muted)] tracking-wide">
        Built for{" "}
        <span className="text-[var(--neon-cyan)]">TECHNOVIT</span> by{" "}
        <span className="text-[var(--neon-magenta)]">GDG VIT Chennai</span>
        {" "}• Prompt Injection CTF
      </footer>
    </div>
  );
}
