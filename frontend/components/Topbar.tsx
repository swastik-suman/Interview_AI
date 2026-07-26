"use client";

import { useEffect, useState } from "react";

const PHASES = ["HR", "TECHNICAL", "CODING", "REPORT"];

export default function Topbar({ activePhase }: { activePhase: string }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const secs = String(elapsed % 60).padStart(2, "0");

  return (
    <div
      className="sticky top-0 z-20 flex items-center justify-between border-b px-5 py-4 backdrop-blur sm:px-7"
      style={{ borderColor: "var(--line)", background: "rgba(10,14,22,0.7)" }}
    >
      <div className="flex items-center gap-2.5">
        <div
          className="h-[26px] w-[26px] rounded-md"
          style={{
            background: "conic-gradient(from 220deg, var(--cyan), var(--violet), var(--cyan))",
            boxShadow: "0 0 16px rgba(76,231,214,0.5)",
          }}
        />
        <div className="font-display text-[15px] font-semibold tracking-wide">
          INTERVIEW<span style={{ color: "var(--cyan)" }}>.AI</span>
        </div>
      </div>

      <div className="hidden gap-1.5 sm:flex">
        {PHASES.map((phase) => {
          const active = phase === activePhase;
          return (
            <div
              key={phase}
              className="font-mono rounded-full border px-3 py-1.5 text-[10.5px] tracking-wide"
              style={
                active
                  ? { color: "var(--bg)", background: "var(--cyan)", borderColor: "var(--cyan)", boxShadow: "0 0 14px rgba(76,231,214,0.5)" }
                  : { color: "var(--muted)", borderColor: "var(--line)" }
              }
            >
              {phase}
            </div>
          );
        })}
      </div>

      <div className="font-mono flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
        <span className="h-1.5 w-1.5 animate-blink rounded-full" style={{ background: "var(--coral)", boxShadow: "0 0 8px var(--coral)" }} />
        LIVE · {mins}:{secs}
      </div>
    </div>
  );
}
