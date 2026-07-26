"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { api, ReportResponse } from "@/lib/api";

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono" style={{ color: "var(--cyan)" }}>{value.toFixed(1)} / 10</span>
      </div>
      <div className="h-2 rounded-full border overflow-hidden" style={{ background: "var(--panel-2)", borderColor: "var(--line)" }}>
        <div className="h-full rounded-full" style={{ width: `${value * 10}%`, background: "linear-gradient(90deg, var(--violet), var(--cyan))" }} />
      </div>
    </div>
  );
}

export default function ReportPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getReport(sessionId)
      .then(setReport)
      .catch(() => setError("Couldn't load the report — the backend may be unreachable."));
  }, [sessionId]);

  return (
    <div className="flex flex-1 flex-col">
      <Topbar activePhase="REPORT" />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12">
        <div className="font-mono mb-2 text-[11px] uppercase tracking-[2px]" style={{ color: "var(--cyan)" }}>
          Session Report
        </div>
        <h1 className="font-display mb-8 text-3xl font-semibold">Here&apos;s how you did</h1>

        {error && (
          <div className="mb-6 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "rgba(255,107,94,0.4)", color: "var(--coral)", background: "rgba(255,107,94,0.08)" }}>
            {error}
          </div>
        )}

        {report && (
          <div className="flex flex-col gap-8">
            <div className="rounded-[18px] border p-7 text-center" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
              <div className="font-mono mb-2 text-[11px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>Overall score</div>
              <div className="font-display text-6xl font-bold" style={{ color: "var(--cyan)" }}>
                {report.overall_score.toFixed(1)}
              </div>
            </div>

            <div className="rounded-[18px] border p-7" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
              <div className="flex flex-col gap-5">
                <ScoreBar label="Technical" value={report.technical_score} />
                <ScoreBar label="Communication" value={report.communication_score} />
                <ScoreBar label="Confidence" value={report.confidence_score} />
                <ScoreBar label="Coding" value={report.coding_score} />
              </div>
            </div>

            <div className="rounded-[18px] border p-7" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
              <div className="font-mono mb-3 text-[11px] uppercase tracking-wide" style={{ color: "var(--coral)" }}>
                Priority improvements
              </div>
              <ul className="m-0 list-disc pl-5 text-sm" style={{ color: "var(--muted)" }}>
                {report.improvements.map((s, i) => <li key={i} className="mb-1.5">{s}</li>)}
              </ul>
            </div>

            <div className="rounded-[18px] border p-7" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
              <div className="font-mono mb-3 text-[11px] uppercase tracking-wide" style={{ color: "var(--cyan)" }}>
                Recommended study topics
              </div>
              <ul className="m-0 list-disc pl-5 text-sm" style={{ color: "var(--muted)" }}>
                {report.recommended_topics.map((s, i) => <li key={i} className="mb-1.5">{s}</li>)}
              </ul>
            </div>

            <button
              onClick={() => router.push("/")}
              className="font-display self-start rounded-xl px-6 py-3 text-sm font-semibold"
              style={{ background: "linear-gradient(120deg, var(--cyan), var(--violet))", color: "#08101a" }}
            >
              Start another session
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
