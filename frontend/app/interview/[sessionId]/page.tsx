"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Topbar from "@/components/Topbar";
import Presence from "@/components/Presence";
import Transcript, { TranscriptMessage } from "@/components/Transcript";
import CodeEditorPanel from "@/components/CodeEditorPanel";
import Hud from "@/components/Hud";
import { api, Mode } from "@/lib/api";

const DIFFICULTY_LABELS = ["", "Warming up", "Steady", "Rising", "Sharp", "Expert"];
const TOTAL_ROUNDS = 5; // rounds before we route to the report; tune freely

export default function InterviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const search = useSearchParams();

  const mode = (search.get("mode") as Mode) || "technical";
  const company = search.get("company") || "General";
  const resumeLoaded = search.get("resumeLoaded") === "1";

  const [questionId, setQuestionId] = useState(search.get("qid") || "");
  const [currentQuestion, setCurrentQuestion] = useState(search.get("q") || "");
  const [difficulty, setDifficulty] = useState(Number(search.get("difficulty")) || 2);
  const [round, setRound] = useState(1);
  const [busy, setBusy] = useState(false);
  const [technicalScore, setTechnicalScore] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    summary: string;
    strengths: string[];
    improvements: string[];
  } | null>(null);

  const [messages, setMessages] = useState<TranscriptMessage[]>([
    { role: "ai", text: currentQuestion },
  ]);

  const handleAnswer = async (text: string, codeSubmission?: string) => {
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text }]);
    try {
      const result = await api.submitAnswer({
        session_id: sessionId,
        question_id: questionId,
        transcript: text,
        code_submission: codeSubmission,
      });

      setLastFeedback({
        summary: result.feedback_summary,
        strengths: result.strengths,
        improvements: result.improvements,
      });
      setMessages((m) => [...m, { role: "ai", text: result.next_question }]);
      setQuestionId(result.next_question_id);
      setCurrentQuestion(result.next_question);
      setDifficulty(result.difficulty);
      // Rough live signal for the HUD; the real per-answer scores come back
      // from /api/report at the end, aggregated across the whole session.
      setTechnicalScore((s) => Math.min(10, s === 0 ? 6.5 : (s + 6.5) / 2));

      if (round >= TOTAL_ROUNDS) {
        router.push(`/report/${sessionId}`);
      } else {
        setRound((r) => r + 1);
      }
    } catch {
      setMessages((m) => [...m, { role: "ai", text: "(Connection hiccup — couldn't reach the backend. Try again.)" }]);
    } finally {
      setBusy(false);
    }
  };

  const phaseLabel = mode === "hr" ? "HR" : mode === "coding" ? "CODING" : mode === "system_design" ? "TECHNICAL" : "TECHNICAL";

  return (
    <div className="flex flex-1 flex-col">
      <Topbar activePhase={phaseLabel} />

      <div className="mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 sm:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <Presence
            label={busy ? "AI Interviewer · Thinking" : "AI Interviewer · Listening"}
            question={currentQuestion}
            sub={`${mode.replace("_", " ")} round · ${company} profile${resumeLoaded ? " · personalized from your resume" : ""}`}
            speaking={!busy}
          />

          {lastFeedback && (
            <div className="rounded-[18px] border p-5" style={{ background: "var(--panel)", borderColor: "var(--line)" }}>
              <div className="font-mono mb-2 text-[11px] uppercase tracking-[1.5px]" style={{ color: "var(--muted)" }}>
                Feedback on your last answer
              </div>
              <p className="mb-3 text-sm">{lastFeedback.summary}</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="font-mono mb-1.5 text-[10px] uppercase tracking-wide" style={{ color: "var(--cyan)" }}>Strengths</div>
                  <ul className="m-0 list-disc pl-4 text-xs" style={{ color: "var(--muted)" }}>
                    {lastFeedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <div className="font-mono mb-1.5 text-[10px] uppercase tracking-wide" style={{ color: "var(--coral)" }}>Improve</div>
                  <ul className="m-0 list-disc pl-4 text-xs" style={{ color: "var(--muted)" }}>
                    {lastFeedback.improvements.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <Transcript
            messages={messages}
            onSubmit={(text) => handleAnswer(text)}
            disabled={busy}
            difficultyLabel={DIFFICULTY_LABELS[difficulty] || "—"}
          />

          {mode === "coding" && (
            <CodeEditorPanel
              disabled={busy}
              onSubmit={(code) => handleAnswer("(code solution submitted — see attached)", code)}
            />
          )}

          <button
            onClick={() => router.push(`/report/${sessionId}`)}
            className="font-mono self-start text-xs underline"
            style={{ color: "var(--muted)" }}
          >
            End session &amp; view report early →
          </button>
        </div>

        <Hud
          difficulty={difficulty}
          technicalScore={technicalScore}
          codingScore={mode === "coding" ? technicalScore * 0.9 : 0}
          companyProfile={company}
          resumeLoaded={resumeLoaded}
          round={round}
          totalRounds={TOTAL_ROUNDS}
        />
      </div>
    </div>
  );
}
