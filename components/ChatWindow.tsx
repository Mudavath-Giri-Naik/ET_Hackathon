"use client";

import { useState } from "react";
import { ExternalLink, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import type { ChatbotResponse } from "@/lib/types";

type Message = {
  role: "user" | "assistant";
  content: string;
  regional?: string;
};

export function ChatWindow() {
  const [language, setLanguage] = useState("hi");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Describe the suspicious call, message, or payment request. I will help you decide what to do next.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;
    const userMessage = input.trim();
    setInput("");
    setMessages((current) => [...current, { role: "user", content: userMessage }]);
    setIsLoading(true);

    const response = await fetch("/api/chatbot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage, language }),
    });
    const data = (await response.json()) as ChatbotResponse & { error?: string };

    setMessages((current) => [
      ...current,
      {
        role: "assistant",
        content: data.error
          ? data.error
          : `${data.verdict.toUpperCase()}: ${data.advisory_en}\nNext: ${
              data.next_action
            }`,
        regional: data.response_regional,
      },
    ]);
    setIsLoading(false);
  }

  return (
    <div className="flex h-[680px] flex-col overflow-hidden rounded-lg border border-white/10 bg-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4">
        <div>
          <h2 className="font-semibold text-white">Citizen Fraud Shield</h2>
          <p className="text-sm text-slate-400">Guidance for suspicious requests</p>
        </div>
        <Select value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="ta">Tamil</option>
          <option value="te">Telugu</option>
        </Select>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={
              message.role === "user"
                ? "ml-auto max-w-[82%] rounded-lg bg-cyan-400 px-4 py-3 text-sm font-medium text-slate-950"
                : "max-w-[82%] rounded-lg bg-white/10 px-4 py-3 text-sm text-slate-100"
            }
          >
            <p className="whitespace-pre-line">{message.content}</p>
            {message.regional ? (
              <p className="mt-3 border-t border-white/10 pt-3 text-slate-200">
                {message.regional}
              </p>
            ) : null}
          </div>
        ))}
        {isLoading ? (
          <div className="max-w-[70%] rounded-lg bg-white/10 px-4 py-3 text-sm text-slate-300">
            Analyzing...
          </div>
        ) : null}
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="flex gap-2">
          <input
            className="h-11 flex-1 rounded-md border border-white/10 bg-black/30 px-3 text-sm text-white outline-none ring-cyan-400/40 placeholder:text-slate-500 focus:ring-2"
            placeholder="Type the suspicious message or call details"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendMessage();
            }}
          />
          <Button onClick={sendMessage} disabled={isLoading}>
            <Send className="size-4" />
            Send
          </Button>
        </div>
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 hover:text-cyan-100"
        >
          Report to NCRB cybercrime portal
          <ExternalLink className="size-4" />
        </a>
      </div>
    </div>
  );
}
