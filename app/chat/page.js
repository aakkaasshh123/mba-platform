"use client";

import { useEffect, useRef, useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import PremiumGate from "@/components/ai/PremiumGate";
import MarkdownLite from "@/components/ai/MarkdownLite";
import AILoading from "@/components/ai/AILoading";
import { useAuth } from "@/components/AuthProvider";
import { askAI } from "@/lib/aiClient";
import { QUICK_PROMPTS } from "@/lib/placementData";

function ChatInner() {
  const { profile } = useAuth();
  const firstName = (profile?.full_name || "there").split(" ")[0];
  const [msgs, setMsgs] = useState([
    {
      role: "assistant",
      text: `Hi ${firstName}, I'm Placement AI. Ask me about any company, role, or domain — or use a quick prompt below.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  const send = async (text) => {
    const t = text ?? input;
    if (!t.trim()) return;
    const next = [...msgs, { role: "user", text: t }];
    setMsgs(next);
    setInput("");
    setLoading(true);
    const sys = `You are Placement AI, an MBA interview-preparation assistant. Student profile: ${profile?.full_name || "a student"}, interested in ${profile?.preferred_domains?.join(", ") || "general"} domains. Be concise, structured, practical. Never fabricate current news or statistics. Never use markdown tables (no '|' pipe syntax) or HTML tags like <br> -- use only '### ' headers, '- ' bullet points, and plain paragraphs.`;
    const history = next.map((m) => `${m.role === "user" ? "Student" : "Assistant"}: ${m.text}`).join("\n");
    const reply = await askAI(sys, history, 900, "chat");
    setMsgs((m) => [...m, { role: "assistant", text: reply }]);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-14 py-12">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Ask anything
      </p>
      <h1 className="font-display text-3xl mb-6">Placement AI</h1>

      <div className="ledger-card flex flex-col" style={{ height: "68vh" }}>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-sm text-sm ${
                  m.role === "user" ? "bg-gold text-ink font-medium" : "bg-paper-dark"
                }`}
              >
                {m.role === "user" ? m.text : <MarkdownLite text={m.text} />}
              </div>
            </div>
          ))}
          {loading && <AILoading />}
          <div ref={endRef} />
        </div>
        <div className="p-4 border-t border-ink/10">
          <div className="flex flex-wrap gap-2 mb-3">
            {QUICK_PROMPTS.map((q, i) => (
              <button
                key={i}
                onClick={() => send(q)}
                className="text-xs px-3 py-1.5 border border-ink/20 rounded-full hover:border-gold hover:text-gold-dark transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask about a company, role, or domain…"
              className="flex-1 border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            />
            <button
              onClick={() => send()}
              className="px-5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumGate feature="Placement AI Chat">
          <ChatInner />
        </PremiumGate>
      </AILayout>
    </RequireAuth>
  );
}
