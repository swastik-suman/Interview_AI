"use client";

interface HudProps {
  difficulty: number;
  technicalScore: number;
  codingScore: number;
  companyProfile: string;
  resumeLoaded: boolean;
  round: number;
  totalRounds: number;
}

function Metric({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div className="mb-1.5">
      <div className="mb-1.5 flex justify-between text-[12.5px]">
        <span>{label}</span>
        <span className="font-mono" style={{ color: "var(--cyan)" }}>{value}</span>
      </div>
      <div className="h-[5px] rounded overflow-hidden border" style={{ background: "var(--panel-2)", borderColor: "var(--line)" }}>
        <div
          className="h-full rounded"
          style={{ width: `${pct}%`, background: "linear-gradient(90deg, var(--violet), var(--cyan))" }}
        />
      </div>
    </div>
  );
}

export default function Hud({
  difficulty,
  technicalScore,
  codingScore,
  companyProfile,
  resumeLoaded,
  round,
  totalRounds,
}: HudProps) {
  const difficultyLabels = ["", "Warming up", "Steady", "Rising", "Sharp", "Expert"];

  return (
    <div className="flex flex-col gap-5 border-t p-6 sm:border-l sm:border-t-0 sm:p-7">
      <div className="font-mono text-[11px] uppercase tracking-[1.5px]" style={{ color: "var(--muted)" }}>
        Live Metrics
      </div>

      <Metric label="Round" value={`${round} / ${totalRounds}`} pct={(round / totalRounds) * 100} />
      <Metric label="Difficulty" value={difficultyLabels[difficulty] || "—"} pct={difficulty * 20} />

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[10px] border p-3" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
          <div className="font-display text-xl font-semibold" style={{ color: "var(--cyan)" }}>
            {technicalScore.toFixed(1)}
          </div>
          <div className="font-mono mt-1 text-[9.5px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>
            Technical
          </div>
        </div>
        <div className="rounded-[10px] border p-3" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
          <div className="font-display text-xl font-semibold" style={{ color: "var(--violet)" }}>
            {codingScore.toFixed(1)}
          </div>
          <div className="font-mono mt-1 text-[9.5px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>
            Coding
          </div>
        </div>
      </div>

      <div>
        <div className="font-mono mb-2.5 text-[11px] uppercase tracking-[1.5px]" style={{ color: "var(--muted)" }}>
          Target Profile
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border p-3" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
          <div
            className="font-display flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-xs font-bold"
            style={{ background: "linear-gradient(135deg, var(--violet), var(--cyan))", color: "var(--bg)" }}
          >
            {companyProfile.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-[12.5px] font-medium">{companyProfile}</div>
            <div className="font-mono text-[10px]" style={{ color: "var(--muted)" }}>
              Adaptive question style
            </div>
          </div>
        </div>
      </div>

      {resumeLoaded && (
        <div>
          <div className="font-mono mb-2.5 text-[11px] uppercase tracking-[1.5px]" style={{ color: "var(--muted)" }}>
            Session Log
          </div>
          <div
            className="flex items-center gap-2.5 rounded-xl border p-3"
            style={{ background: "var(--panel)", borderColor: "rgba(124,92,252,0.35)" }}
          >
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-sm" style={{ background: "linear-gradient(135deg,#22304a,#0d1320)" }}>
              📄
            </div>
            <div>
              <div className="text-[12.5px] font-medium">Resume loaded</div>
              <div className="font-mono text-[10px]" style={{ color: "var(--muted)" }}>
                Personalizing questions
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
