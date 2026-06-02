"use client";

import { useChat } from "@ai-sdk/react";
import { UIMessage } from "ai";
import { useEffect, useRef, useState } from "react";

function getTextContent(message: UIMessage): string {
  return message.parts
    .filter((p) => p.type === "text")
    .map((p) => (p as { type: "text"; text: string }).text)
    .join("");
}

export default function Home() {
  const { messages, sendMessage, status } = useChat();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isLoading = status === "streaming" || status === "submitted";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend() {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    sendMessage({ text });
  }

  const QUICK_PROMPTS = [
    "What's the current campaign status?",
    "Write me a new ad hook",
    "Should I edit the campaign settings?",
    "Draft a stakeholder update",
  ];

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
            <p className="text-[#7ecdd3] text-xs">
              Senior paid media strategist
            </p>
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
                  onClick={() => {
                    setInput("");
                    sendMessage({ text: prompt });
                  }}
                  className="text-left bg-[#0a6b72] hover:bg-[#0d7a82] text-[#c8eef0] text-sm px-4 py-3 rounded-xl transition-colors border border-[#0d7a82]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => {
          const text = getTextContent(message);
          if (!text && message.role !== "user") return null;
          return (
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
                {text}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex justify-start">
            <div className="w-7 h-7 rounded-full bg-[#F97316] flex items-center justify-center flex-shrink-0 mr-2 mt-1">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <div className="bg-[#0a3d42] rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                <span className="w-1.5 h-1.5 bg-[#7ecdd3] rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-[#7ecdd3] rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-[#7ecdd3] rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}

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
                handleSend();
              }
            }}
            placeholder="Ask about the campaign, creative, copy, or performance..."
            rows={1}
            className="flex-1 bg-[#0a3d42] text-white placeholder-[#4a9aa0] rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#F97316] border border-[#0a6b72] max-h-32"
            style={{ minHeight: "48px" }}
          />
          <button
            onClick={handleSend}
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
