"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, Mode } from "@/lib/api";

const MODES: { id: Mode; label: string; desc: string }[] = [
  { id: "hr", label: "HR / Behavioral", desc: "Tell-me-about-yourself, conflict stories, motivation" },
  { id: "technical", label: "Technical", desc: "DSA, DBMS, OS, networks, system fundamentals" },
  { id: "coding", label: "Coding", desc: "Live editor, test cases, style + complexity review" },
  { id: "system_design", label: "System Design", desc: "Scalability, trade-offs, architecture" },
];

const COMPANIES = ["General", "Google", "Microsoft", "Amazon", "Atlassian", "Adobe", "Oracle"];

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mode, setMode] = useState<Mode>("technical");
  const [company, setCompany] = useState("General");
  const [resumeText, setResumeText] = useState<string | undefined>(undefined);
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResumeUpload = async (file: File) => {
    setResumeName(file.name);
    try {
      const { resume_text } = await api.uploadResume(file);
      setResumeText(resume_text);
    } catch {
      setError("Couldn't read that resume — try a text-based PDF.");
      setResumeName(null);
    }
  };

  const startInterview = async () => {
    setLoading(true);
    setError(null);
    try {
      const session = await api.startSession({
        user_name: name || "Candidate",
        mode,
        company_profile: company,
        resume_text: resumeText,
      });
      const params = new URLSearchParams({
        qid: session.first_question_id,
        q: session.first_question,
        difficulty: String(session.difficulty),
        mode,
        company,
        resumeLoaded: resumeText ? "1" : "0",
      });
      router.push(`/interview/${session.session_id}?${params.toString()}`);
    } catch {
      setError("Couldn't reach the interview backend. Is it running on the configured API URL?");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col justify-center px-6 py-16">
      <div className="mb-10">
        <div className="font-mono mb-4 text-[11px] uppercase tracking-[2px]" style={{ color: "var(--cyan)" }}>
          AI Interview Simulator
        </div>
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
          Practice like it&apos;s <span style={{ color: "var(--cyan)" }}>the real thing.</span>
        </h1>
        <p className="mt-4 max-w-xl text-[15px]" style={{ color: "var(--muted)" }}>
          An adaptive AI interviewer that asks real follow-ups, reviews your code, and
          grades your communication — not just whether the answer was right.
        </p>
      </div>

      <div className="rounded-[18px] border p-7" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
        <label className="font-mono mb-2 block text-[11px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          Your name
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Swastik"
          className="mb-6 w-full rounded-xl border px-4 py-3 text-sm outline-none"
          style={{ background: "var(--panel-2)", borderColor: "var(--line)", color: "var(--text)" }}
        />

        <label className="font-mono mb-2 block text-[11px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          Round type
        </label>
        <div className="mb-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className="rounded-xl border p-3.5 text-left transition"
              style={
                mode === m.id
                  ? { borderColor: "var(--cyan)", background: "rgba(76,231,214,0.06)" }
                  : { borderColor: "var(--line)", background: "var(--panel-2)" }
              }
            >
              <div className="font-display text-sm font-medium">{m.label}</div>
              <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{m.desc}</div>
            </button>
          ))}
        </div>

        <label className="font-mono mb-2 block text-[11px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          Target company profile
        </label>
        <select
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="mb-6 w-full rounded-xl border px-4 py-3 text-sm outline-none"
          style={{ background: "var(--panel-2)", borderColor: "var(--line)", color: "var(--text)" }}
        >
          {COMPANIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <label className="font-mono mb-2 block text-[11px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          Resume (optional — personalizes your questions)
        </label>
        <div className="mb-7 flex items-center gap-3">
          <label
            className="font-mono cursor-pointer rounded-xl border px-4 py-2.5 text-xs"
            style={{ borderColor: "var(--line)", background: "var(--panel-2)", color: "var(--cyan)" }}
          >
            Upload PDF
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleResumeUpload(e.target.files[0])}
            />
          </label>
          {resumeName && <span className="text-xs" style={{ color: "var(--muted)" }}>{resumeName}</span>}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border px-4 py-3 text-xs" style={{ borderColor: "rgba(255,107,94,0.4)", color: "var(--coral)", background: "rgba(255,107,94,0.08)" }}>
            {error}
          </div>
        )}

        <button
          onClick={startInterview}
          disabled={loading}
          className="font-display w-full rounded-xl py-3.5 text-sm font-semibold disabled:opacity-50"
          style={{ background: "linear-gradient(120deg, var(--cyan), var(--violet))", color: "#08101a" }}
        >
          {loading ? "Starting session..." : "Start interview"}
        </button>
      </div>
    </main>
  );
}
