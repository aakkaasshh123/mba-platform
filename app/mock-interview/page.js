"use client";

import { useEffect, useRef, useState } from "react";
import RequireAuth from "@/components/ai/RequireAuth";
import AILayout from "@/components/ai/AILayout";
import PremiumGate from "@/components/ai/PremiumGate";
import MarkdownLite from "@/components/ai/MarkdownLite";
import AILoading from "@/components/ai/AILoading";
import { useAuth } from "@/components/AuthProvider";
import { askAI } from "@/lib/aiClient";
import { completeModule } from "@/lib/readiness";
import { INTERVIEW_TYPES } from "@/lib/placementData";

function MockInterviewInner() {
  const { profile, refreshProfile } = useAuth();
  const [config, setConfig] = useState({ company: "", role: "", type: "Mixed", started: false });
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  const sysPrompt = `You are an AI interviewer conducting a ${config.type} interview for ${config.role || "a placement role"} at ${config.company || "a company"}. Ask one question at a time. After the student answers, ask a natural, specific follow-up based on what they said before moving to a new topic. Keep each message short (2-4 sentences max). Do not summarize or evaluate mid-interview — save that for the end.`;

  const start = async () => {
    setConfig((c) => ({ ...c, started: true }));
    setLoading(true);
    const reply = await askAI(sysPrompt, "Begin the interview with an opening question.", 400, "mock_interview");
    setMsgs([{ role: "assistant", text: reply }]);
    setLoading(false);
  };

  const send = async () => {
    if (!input.trim()) return;
    const next = [...msgs, { role: "user", text: input }];
    setMsgs(next);
    setInput("");
    setLoading(true);
    const history = next.map((m) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.text}`).join("\n");
    const reply = await askAI(sysPrompt, history + "\nInterviewer:", 400, "mock_interview");
    setMsgs((m) => [...m, { role: "assistant", text: reply }]);
    setLoading(false);
  };

  const finish = async () => {
    setLoading(true);
    const transcript = msgs.map((m) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.text}`).join("\n");
    const sys =
      "You are scoring a mock MBA placement interview. Give an honest, specific report using '### ' headers: Overall Score (x/10), Strong Areas, Weak Areas, Specific Improvements, and one Better Answer Example. Never use markdown tables (no '|' pipe syntax) or HTML tags like <br> -- use only '### ' headers, '- ' bullet points, and plain paragraphs.";
    const text = await askAI(sys, `Transcript:\n${transcript}`, 1200, "mock_interview");
    setReport(text);
    setLoading(false);
    await completeModule(profile, 'mock_interview_1');
    refreshProfile();
  };

  if (!config.started) {
    return (
      <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-14 py-12">
        <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">Live practice</p>
        <h1 className="font-display text-3xl mb-2">AI Mock Interview</h1>
        <p className="text-ink/60 text-sm mb-6">
          The AI adapts follow-up questions to your answers — it's a conversation, not a quiz.
        </p>
        <div className="ledger-card p-7">
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              placeholder="Company"
              value={config.company}
              onChange={(e) => setConfig((c) => ({ ...c, company: e.target.value }))}
              className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            />
            <input
              placeholder="Role"
              value={config.role}
              onChange={(e) => setConfig((c) => ({ ...c, role: e.target.value }))}
              className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
            />
            <select
              value={config.type}
              onChange={(e) => setConfig((c) => ({ ...c, type: e.target.value }))}
              className="border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none sm:col-span-2"
            >
              {INTERVIEW_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <button
            onClick={start}
            className="mt-5 px-6 py-3 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
          >
            ▶ Start interview
          </button>
        </div>
      </div>
    );
  }

  if (report) {
    return (
      <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-14 py-12">
        <h1 className="font-display text-3xl mb-4">Interview Report</h1>
        <div className="ledger-card p-7">
          <MarkdownLite text={report} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 lg:px-14 py-12">
      <div className="ledger-card flex flex-col" style={{ height: "68vh" }}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-ink/10">
          <span className="font-display font-semibold">
            {config.type} · {config.company || "Company"}
          </span>
          <button
            onClick={finish}
            disabled={msgs.length < 2 || loading}
            className="text-xs px-3 py-1.5 border border-ink/20 rounded-sm hover:border-gold transition-colors disabled:opacity-40"
          >
            End & get report
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-sm text-sm ${
                  m.role === "user" ? "bg-gold text-ink font-medium" : "bg-paper-dark"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && <AILoading text="Interviewer is typing…" />}
          <div ref={endRef} />
        </div>
        <div className="p-4 border-t border-ink/10 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type your answer…"
            className="flex-1 border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
          <button
            onClick={send}
            className="px-5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MockInterviewPage() {
  return (
    <RequireAuth>
      <AILayout>
        <PremiumGate feature="Mock Interview">
          <MockInterviewInner />
        </PremiumGate>
      </AILayout>
    </RequireAuth>
  );
}
