"use client";

import { useEffect, useRef, useState } from "react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const QUICK_PROMPTS = [
  "What's the current campaign status?",
  "Write me a new ad hook",
  "Should I edit the campaign settings?",
  "Draft a stakeholder update",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: m.content + chunk }
              : m
          )
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: "Something went wrong. Please try again." }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen bg-[#075056]">
      {/* Header */}
      <header className="flex items-center gap-3 px-6 py-4 border-b border-[#0a6b72]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F97316] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">N</span>
          </div>
          <div>
            <h1 className="text-white font-semibold text-base leading-tight">
              NVT Meta Ads Consultant
            </h1>
            <p className="text-[#7ecdd3] text-xs">Senior paid media strategist</p>
          </div>
        </div>
        <div className="ml-auto">
          <span className="bg-[#0a6b72] text-[#7ecdd3] text-xs px-3 py-1 rounded-full">
            Active campaign running
          </span>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-6 pb-16">
            <div className="w-16 h-16 rounded-full bg-[#F97316] flex items-center justify-center">
              <span className="text-white font-bold text-2xl">N</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-white text-xl font-semibold">
                NVT Meta Ads Consultant
              </h2>
              <p className="text-[#7ecdd3] text-sm max-w-sm">
                Ask me about the campaign, creative strategy, copy, targeting,
                performance data, or what to do next.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-left bg-[#0a6b72] hover:bg-[#0d7a82] text-[#c8eef0] text-sm px-4 py-3 rounded-xl transition-colors border border-[#0d7a82]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-[#F97316] flex items-center justify-center flex-shrink-0 mr-2 mt-1">
                <span className="text-white font-bold text-xs">N</span>
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                message.role === "user"
                  ? "bg-[#F97316] text-white rounded-tr-sm"
                  : "bg-[#0a3d42] text-[#e0f4f5] rounded-tl-sm"
              }`}
            >
              {message.content || (
                <div className="flex gap-1 items-center h-4">
                  <span className="w-1.5 h-1.5 bg-[#7ecdd3] rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 bg-[#7ecdd3] rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 bg-[#7ecdd3] rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              )}
            </div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-6 pt-2 border-t border-[#0a6b72]">
        <div className="flex gap-3 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder="Ask about the campaign, creative, copy, or performance..."
            rows={1}
            className="flex-1 bg-[#0a3d42] text-white placeholder-[#4a9aa0] rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#F97316] border border-[#0a6b72] max-h-32"
            style={{ minHeight: "48px" }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="bg-[#F97316] hover:bg-[#ea6c0a] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl px-5 py-3 text-sm font-medium transition-colors flex-shrink-0"
          >
            Send
          </button>
        </div>
        <p className="text-[#4a9aa0] text-xs text-center mt-3">
          NVT internal tool. Campaign data current as of June 1, 2026.
        </p>
      </div>
    </div>
  );
}
