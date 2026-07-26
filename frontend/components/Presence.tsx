"use client";

interface PresenceProps {
  label: string;
  question: string;
  sub: string;
  speaking?: boolean;
}

export default function Presence({ label, question, sub, speaking = true }: PresenceProps) {
  return (
    <div
      className="relative flex items-center gap-7 overflow-hidden rounded-[18px] border p-6 sm:p-7"
      style={{ background: "var(--panel)", borderColor: "var(--line)" }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(120deg, rgba(124,92,252,0.06), transparent 50%)",
        }}
      />

      <div className="relative h-[110px] w-[110px] flex-shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4CE7D6" />
              <stop offset="100%" stopColor="#7C5CFC" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--line)" strokeWidth="3" />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#ringGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="283"
            strokeDashoffset="70"
            className={speaking ? "animate-pulse-ring" : ""}
            style={{ filter: "drop-shadow(0 0 6px rgba(76,231,214,0.6))" }}
          />
        </svg>
        <div
          className="absolute inset-[18px] flex items-center justify-center rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, #22304a, #0d1320 70%)",
            boxShadow: "inset 0 0 20px rgba(0,0,0,0.6)",
          }}
        >
          <div
            className={`h-[10px] w-[10px] rounded-full ${speaking ? "animate-core-breathe" : ""}`}
            style={{
              background: "var(--cyan)",
              boxShadow: "0 0 14px var(--cyan), 0 0 28px rgba(76,231,214,0.6)",
            }}
          />
        </div>
      </div>

      <div className="relative flex-1">
        <div
          className="font-mono mb-1.5 text-[11px] uppercase tracking-[1.5px]"
          style={{ color: "var(--cyan)" }}
        >
          {label}
        </div>
        <div className="font-display text-[17px] font-medium leading-relaxed sm:text-[19px]">
          {question}
        </div>
        <div className="mt-1.5 text-[12.5px]" style={{ color: "var(--muted)" }}>
          {sub}
        </div>
      </div>

      <div className="relative hidden h-9 flex-shrink-0 items-end gap-[3px] sm:flex">
        {[30, 70, 100, 55, 85, 40, 65].map((h, i) => (
          <span
            key={i}
            className={speaking ? "animate-wave" : ""}
            style={{
              width: 4,
              height: `${h}%`,
              borderRadius: 2,
              background: "linear-gradient(180deg, var(--cyan), var(--violet))",
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
