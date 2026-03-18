"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Trash2,
  Wifi,
  WifiOff,
  ChevronDown,
  Bot,
  User,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAiStore, type ChatMessage } from "@/stores/ai-store";

const QUICK_PROMPTS = [
  "En yakin park yeri nerede?",
  "En ucuz park yeri hangisi?",
  "EV sarj olan park yeri var mi?",
  "Taksim'de bos yer var mi?",
];

export function AiChatWidget() {
  const {
    isOpen,
    messages,
    isLoading,
    isOllamaOnline,
    error,
    selectedModel,
    toggleOpen,
    setOpen,
    addMessage,
    updateLastAssistantMessage,
    setLoading,
    setOllamaOnline,
    setAvailableModels,
    setSelectedModel,
    setError,
    clearMessages,
  } = useAiStore();

  const [mounted, setMounted] = useState(false);
  const [input, setInput] = useState("");

  // Prevent hydration mismatch — wait for client mount
  useEffect(() => { setMounted(true); }, []);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Check Ollama health on mount
  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  async function checkHealth() {
    try {
      const res = await fetch("/api/ai/chat", { method: "GET" });
      const data = await res.json();

      if (data.status === "online") {
        setOllamaOnline(true);
        setAvailableModels(data.models || []);
        if (!selectedModel && data.models?.length > 0) {
          setSelectedModel(data.defaultModel || data.models[0]);
        }
      } else {
        setOllamaOnline(false);
      }
    } catch {
      setOllamaOnline(false);
    }
  }

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setInput("");
      setError(null);

      // Add user message
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      };
      addMessage(userMsg);

      // Add placeholder assistant message
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        isStreaming: true,
      };
      addMessage(assistantMsg);

      setLoading(true);

      try {
        // Build message history for context
        const chatHistory = useAiStore
          .getState()
          .messages.filter((m) => !m.isStreaming)
          .slice(-10) // Keep last 10 messages for context
          .map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          }));

        // Add current user message
        chatHistory.push({ role: "user", content: trimmed });

        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: chatHistory,
            model: selectedModel || undefined,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ error: "Bilinmeyen hata" }));
          throw new Error(errData.error || `HTTP ${res.status}`);
        }

        // Read SSE stream
        const reader = res.body?.getReader();
        if (!reader) throw new Error("No stream reader");

        const decoder = new TextDecoder();
        let fullContent = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine.startsWith("data: ")) continue;

            const dataStr = trimmedLine.slice(6);
            if (dataStr === "[DONE]") continue;

            try {
              const data = JSON.parse(dataStr);
              if (data.error) {
                throw new Error(data.error);
              }
              if (data.content) {
                fullContent += data.content;
                updateLastAssistantMessage(fullContent);
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message !== dataStr) {
                // Re-throw if it's a real error, not a JSON parse failure
                if (!dataStr.startsWith("{")) continue;
                throw parseErr;
              }
            }
          }
        }

        // Finalize - mark as not streaming
        const state = useAiStore.getState();
        const msgs = [...state.messages];
        const lastIdx = msgs.length - 1;
        if (lastIdx >= 0 && msgs[lastIdx].role === "assistant") {
          msgs[lastIdx] = {
            ...msgs[lastIdx],
            content: fullContent || "Yanit alinamadi.",
            isStreaming: false,
          };
          useAiStore.setState({ messages: msgs });
        }
      } catch (err) {
        const errMessage =
          err instanceof Error ? err.message : "Bir hata olustu";
        setError(errMessage);

        // Remove the empty assistant message
        const state = useAiStore.getState();
        const msgs = state.messages.filter(
          (m) => !(m.role === "assistant" && m.isStreaming && !m.content),
        );
        // If there's a streaming message with content, mark it as done
        const lastMsg = msgs[msgs.length - 1];
        if (lastMsg?.isStreaming) {
          msgs[msgs.length - 1] = { ...lastMsg, isStreaming: false };
        }
        useAiStore.setState({ messages: msgs });
      } finally {
        setLoading(false);
      }
    },
    [isLoading, selectedModel],
  );

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleQuickPrompt(prompt: string) {
    sendMessage(prompt);
  }

  if (!mounted) return null;

  return (
    <>
      {/* Floating Action Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={toggleOpen}
            className={cn(
              "fixed z-50 bottom-[5.5rem] right-4 md:bottom-8 md:right-8",
              "w-12 h-12 rounded-2xl",
              "bg-gradient-to-br from-primary to-blue-600",
              "shadow-[0_4px_20px_rgba(0,102,255,0.4)]",
              "flex items-center justify-center",
              "hover:shadow-[0_4px_28px_rgba(0,102,255,0.5)] hover:scale-105",
              "active:scale-95 transition-all duration-200",
              "group",
            )}
            aria-label="AI Park Asistani"
          >
            <Sparkles className="w-6 h-6 text-white group-hover:rotate-12 transition-transform" />

            {/* Online indicator */}
            <div
              className={cn(
                "absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white",
                isOllamaOnline ? "bg-emerald-500" : "bg-slate-400",
              )}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={cn(
              "fixed z-50",
              // Mobile: full screen
              "inset-0 md:inset-auto",
              // Desktop: positioned bottom-right
              "md:bottom-8 md:right-8 md:w-[400px] md:h-[600px] md:max-h-[80vh]",
              "flex flex-col",
              "bg-white dark:bg-slate-900",
              "md:rounded-2xl md:shadow-2xl md:border md:border-border-light md:dark:border-border-dark",
              "overflow-hidden",
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border-light dark:border-border-dark bg-gradient-to-r from-primary/5 to-blue-600/5 dark:from-primary/10 dark:to-blue-600/10">
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-md">
                  <Bot className="w-5 h-5 text-white" />
                  <div
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-[1.5px] border-white dark:border-slate-900",
                      isOllamaOnline ? "bg-emerald-500" : "bg-slate-400",
                    )}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text-primary dark:text-text-dark-primary leading-tight">
                    Park Asistani
                  </h3>
                  <div className="flex items-center gap-1.5">
                    {isOllamaOnline ? (
                      <>
                        <Wifi className="w-3 h-3 text-emerald-500" />
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                          {selectedModel || "Ollama"} aktif
                        </span>
                      </>
                    ) : (
                      <>
                        <WifiOff className="w-3 h-3 text-slate-400" />
                        <span className="text-[11px] text-slate-400 font-medium">
                          Ollama baglantisi yok
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    onClick={clearMessages}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-text-tertiary hover:text-danger hover:bg-danger/10 transition-colors"
                    aria-label="Sohbeti temizle"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  aria-label="Kapat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth"
            >
              {/* Welcome message */}
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-4 py-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-blue-600/10 dark:from-primary/20 dark:to-blue-600/20 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-center max-w-[280px]">
                    <h4 className="text-base font-semibold text-text-primary dark:text-text-dark-primary mb-1">
                      Park Asistani
                    </h4>
                    <p className="text-sm text-text-secondary dark:text-text-dark-secondary leading-relaxed">
                      Istanbul&apos;da park yeri bulmaniza yardimci olurum. Fiyat, konum, musaitlik hakkinda sorun.
                    </p>
                  </div>

                  {/* Quick prompts */}
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleQuickPrompt(prompt)}
                        disabled={!isOllamaOnline || isLoading}
                        className={cn(
                          "px-3 py-1.5 text-xs font-medium rounded-full",
                          "border border-primary/20 text-primary",
                          "hover:bg-primary/5 hover:border-primary/40",
                          "active:scale-95 transition-all",
                          "disabled:opacity-40 disabled:cursor-not-allowed",
                        )}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>

                  {/* Ollama offline warning */}
                  {!isOllamaOnline && (
                    <div className="flex items-start gap-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl px-3 py-2.5 mt-4 max-w-[320px]">
                      <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                          Ollama calismiyor
                        </p>
                        <p className="text-[11px] text-amber-600/80 dark:text-amber-400/70 mt-0.5 leading-relaxed">
                          Terminal&apos;de{" "}
                          <code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded text-[10px] font-mono">
                            ollama serve
                          </code>{" "}
                          komutunu calistirin, ardinda{" "}
                          <code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded text-[10px] font-mono">
                            ollama pull llama3.2:3b
                          </code>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Messages */}
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2 bg-red-50 dark:bg-red-950/20 rounded-xl px-3 py-2">
                  <AlertCircle className="w-4 h-4 text-danger flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-danger">{error}</p>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-border-light dark:border-border-dark px-3 py-3 bg-white dark:bg-slate-900 safe-bottom">
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      isOllamaOnline
                        ? "Park hakkinda bir sey sorun..."
                        : "Ollama baglantisi bekleniyor..."
                    }
                    disabled={!isOllamaOnline || isLoading}
                    rows={1}
                    className={cn(
                      "w-full resize-none rounded-xl border border-border-light dark:border-border-dark",
                      "bg-slate-50 dark:bg-slate-800",
                      "px-3.5 py-2.5 pr-2",
                      "text-sm text-text-primary dark:text-text-dark-primary",
                      "placeholder:text-text-tertiary dark:placeholder:text-text-dark-secondary/50",
                      "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      "transition-colors max-h-[120px]",
                    )}
                    style={{
                      height: "auto",
                      minHeight: "40px",
                    }}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement;
                      target.style.height = "auto";
                      target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
                    }}
                  />
                </div>
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isLoading || !isOllamaOnline}
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                    "bg-primary text-white",
                    "hover:bg-primary-hover shadow-md hover:shadow-lg",
                    "active:scale-95 transition-all",
                    "disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none",
                  )}
                  aria-label="Gonder"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[10px] text-text-tertiary dark:text-text-dark-secondary/50 text-center mt-1.5">
                Ollama ile yerel AI &middot; Veriniz cihazinizda kalir
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Individual message bubble
function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("flex gap-2.5", isUser && "flex-row-reverse")}
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0",
          isUser
            ? "bg-primary/10 dark:bg-primary/20"
            : "bg-gradient-to-br from-primary to-blue-600",
        )}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-primary" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-white" />
        )}
      </div>

      {/* Content */}
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-3.5 py-2.5",
          isUser
            ? "bg-primary text-white rounded-tr-md"
            : "bg-slate-100 dark:bg-slate-800 text-text-primary dark:text-text-dark-primary rounded-tl-md",
        )}
      >
        <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
          {message.content || (
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:300ms]" />
            </span>
          )}
        </p>

        {/* Streaming indicator */}
        {message.isStreaming && message.content && (
          <span className="inline-block w-1.5 h-4 bg-current/50 animate-pulse ml-0.5 -mb-0.5 rounded-full" />
        )}
      </div>
    </motion.div>
  );
}
