"use client";

import { useEffect, useRef, useState } from "react";
import { useVoice } from "../lib/useVoice";

export interface TranscriptMessage {
  role: "ai" | "user";
  text: string;
}

interface TranscriptProps {
  messages: TranscriptMessage[];
  onSubmit: (text: string) => void;
  disabled?: boolean;
  difficultyLabel: string;
}

export default function Transcript({ messages, onSubmit, disabled, difficultyLabel }: TranscriptProps) {
  const [draft, setDraft] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const { isListening, isSpeaking, isSupported, listen, stopListening, speak, stopSpeaking } = useVoice();
  const lastSpokenIndex = useRef(-1);

  // Speak each new AI message aloud as it arrives (if auto-speak is on).
  useEffect(() => {
    if (!autoSpeak || !isSupported) return;
    const lastIndex = messages.length - 1;
    if (lastIndex < 0 || lastIndex === lastSpokenIndex.current) return;
    const last = messages[lastIndex];
    if (last.role === "ai") {
      speak(last.text);
      lastSpokenIndex.current = lastIndex;
    }
  }, [messages, autoSpeak, isSupported, speak]);

  const send = () => {
    const text = draft.trim();
    if (!text || disabled) return;
    onSubmit(text);
    setDraft("");
  };

  const handleMicClick = () => {
    if (!isSupported) return;
    if (isListening) {
      stopListening();
      return;
    }
    listen((text) => setDraft((prev) => (prev ? `${prev} ${text}` : text)));
  };

  return (
    <div className="rounded-[18px] border p-6" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
      <div className="mb-4 flex items-center justify-between">
        <div className="font-mono text-[11px] uppercase tracking-[1.5px]" style={{ color: "var(--muted)" }}>
          Transcript
        </div>
        <div className="flex items-center gap-2">
          {isSupported && (
            <button
              type="button"
              onClick={() => {
                if (isSpeaking) stopSpeaking();
                setAutoSpeak((v) => !v);
              }}
              title={autoSpeak ? "AI voice is on — click to mute" : "AI voice is off — click to unmute"}
              className="font-mono flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition"
              style={{
                color: autoSpeak ? "var(--cyan)" : "var(--muted)",
                borderColor: autoSpeak ? "rgba(76,231,214,0.4)" : "var(--line)",
                background: autoSpeak ? "rgba(76,231,214,0.08)" : "transparent",
              }}
            >
              {autoSpeak ? "🔊 Voice on" : "🔇 Voice off"}
            </button>
          )}
          <div
            className="font-mono flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px]"
            style={{ color: "var(--coral)", borderColor: "rgba(255,107,94,0.4)", background: "rgba(255,107,94,0.08)" }}
          >
            ▲ Difficulty: {difficultyLabel}
          </div>
        </div>
      </div>

      <div className="flex max-h-[280px] flex-col gap-3.5 overflow-y-auto pr-1.5">
        {messages.map((m, i) => (
          <div key={i} className="flex gap-3 text-sm leading-relaxed">
            <div
              className="font-mono w-[52px] flex-shrink-0 pt-0.5 text-[10.5px]"
              style={{ color: m.role === "ai" ? "var(--cyan)" : "var(--violet)" }}
            >
              {m.role === "ai" ? "AI" : "YOU"}
            </div>
            <p className="m-0" style={{ color: m.role === "ai" ? "var(--text)" : "#C7CEDA" }}>
              {m.text}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4.5 flex items-center gap-3 border-t pt-4.5" style={{ borderColor: "var(--line)" }}>
        <button
          type="button"
          onClick={handleMicClick}
          disabled={!isSupported || disabled}
          aria-label={isSupported ? (isListening ? "Stop recording" : "Speak your answer") : "Voice input not supported in this browser"}
          title={
            isSupported
              ? isListening
                ? "Listening… click to stop"
                : "Click to speak your answer"
              : "Voice input needs Chrome or Edge"
          }
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border transition hover:shadow-[0_0_12px_rgba(76,231,214,0.25)] disabled:opacity-40 disabled:hover:shadow-none"
          style={{
            background: isListening ? "rgba(255,107,94,0.15)" : "var(--panel-2)",
            borderColor: isListening ? "var(--coral)" : "var(--line)",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke={isListening ? "var(--coral)" : "var(--cyan)"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-[18px] w-[18px] ${isListening ? "animate-pulse" : ""}`}
          >
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
          </svg>
        </button>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          disabled={disabled}
          type="text"
          placeholder="Type your answer..."
          className="flex-1 rounded-xl border px-4 py-3 text-[13.5px] outline-none"
          style={{ background: "var(--panel-2)", borderColor: "var(--line)", color: "var(--text)" }}
        />
        <button
          onClick={send}
          disabled={disabled}
          className="font-display rounded-xl px-5 py-3 text-[13px] font-semibold disabled:opacity-50"
          style={{ background: "linear-gradient(120deg, var(--cyan), var(--violet))", color: "#08101a" }}
        >
          Respond
        </button>
      </div>
    </div>
  );
}
