# 🎯 MASTER PROMPT: AI Interview Simulator Platform

> Paste this entire document to any AI coding assistant (Claude, GPT, Cursor, etc.) to
> generate, extend, or resume work on this project. It is written to be self-contained.

---

## 1. PROJECT IDENTITY

**Name:** AI Interview Simulator (working title — placeholder: `INTERVIEW.AI` / rename as desired)

**One-line pitch:** A platform where a student practices real, adaptive interviews with
an AI interviewer that listens, watches, asks follow-ups, evaluates code, and delivers
a detailed performance report — closer to a real technical interview than any existing
prep tool.

**Target user:** College students / early-career engineers preparing for placements,
internships, and technical interviews (DSA, CS fundamentals, HR rounds, system design).

**Why it's different from LeetCode / YouTube / static mock question banks:**
- Real conversational pressure (follow-ups, interruptions, time limits)
- Personalized to the candidate's own resume and answers
- Multi-modal evaluation: voice, code, and (optionally) webcam signal
- Produces an actionable, scored report — not just "correct/incorrect"

---

## 2. PROBLEM STATEMENT

Most interview prep is passive and one-dimensional. Students rehearse answers in
isolation, without:
- Real interview pressure or unpredictability
- Follow-up questions that probe deeper based on what they just said
- Practice speaking clearly and concisely under time constraints
- Personalized, structured feedback tied to their own resume/projects

**Goal:** simulate the real experience closely enough that using this platform is itself
interview practice, not just content consumption.

---

## 3. CORE FEATURES (MVP scope)

### 3.1 AI HR / Behavioral Interview
- Asks standard behavioral questions (tell me about yourself, strengths/weaknesses,
  conflict/challenge stories, "why should we hire you", etc.)
- Generates **dynamic follow-ups** based on the candidate's actual answer instead of a
  fixed script (e.g., if they mention a project, dig into specifics).

### 3.2 Technical Interview (Q&A)
- Question bank + LLM-generated questions across: DSA, DBMS, OS, Computer Networks,
  OOP, Java, Python, System Design.
- **Adaptive difficulty**: escalates or de-escalates based on answer quality.

### 3.3 Coding Round
- In-browser code editor (Monaco) with syntax highlighting, multiple language support,
  test case execution, and a visible timer.
- Optional AI hints (rate-limited, penalized in scoring if used).
- AI reviews **correctness, time/space efficiency, and code readability/style** — not
  just pass/fail on test cases.

### 3.4 Voice Conversation Mode
- AI speaks questions aloud (TTS) instead of only displaying text.
- Candidate responds by speaking; response is transcribed (STT) and fed back into the
  LLM as the "answer" for follow-up generation and scoring.

### 3.5 Resume-Based Personalization
- Candidate uploads resume (PDF).
- AI parses it and asks project/experience-specific questions
  (e.g., "Explain the architecture of [Project X]", "Why did you choose FastAPI here?").
- Every interview becomes unique to the candidate.

### 3.6 Webcam Analysis (optional module, off by default / opt-in)
- Lightweight computer-vision signal for: eye contact estimate, head movement,
  general attentiveness.
- **Framed explicitly as guidance, not judgment** — never a hard pass/fail signal, and
  clearly disclosed/consented to before camera access is requested.

### 3.7 Communication Analysis
- From the transcribed voice answer, evaluate: filler-word frequency ("um", "like"),
  speaking pace, clarity, vocabulary range, pause patterns, and an overall confidence
  estimate.

### 3.8 Live, Explanatory Feedback
- Feedback is never just "correct" / "wrong."
- Structure: what was good → what to improve → a stronger model answer → why it's stronger.

### 3.9 Company-Specific Interview Modes
- Candidate selects a target company (Google, Microsoft, Amazon, Atlassian, Adobe,
  Oracle, or custom).
- Question style, difficulty curve, and pacing adapt to that company's known interview
  patterns (maintained as configurable profiles, not hardcoded per-company logic).

### 3.10 Final Report
At the end of a session, generate:
- Overall score
- Technical score
- Communication score
- Confidence score
- Coding score
- Specific, prioritized list of improvements
- Recommended study topics / resources

---

## 4. ADVANCED / DIFFERENTIATING FEATURES (post-MVP)

| Feature | Description |
|---|---|
| **Interview Memory** | Stores history across sessions; tracks improvement trends over time per skill area. |
| **Stress Mode** | AI interrupts politely, injects unexpected follow-ups, or abruptly changes topic — mimics real high-pressure interviews. |
| **Whiteboard Mode** | Freeform canvas to draw algorithms, trees, diagrams, or system architecture live during the interview. |
| **Pair Programming Mode** | AI acts as a senior engineer collaborating on a coding task rather than just testing the candidate. |
| **System Design Round** | Candidate designs a system (e.g., URL shortener, chat app); AI evaluates scalability, trade-offs, and communication of the design. |

---

## 5. SUGGESTED TECH STACK

**Frontend:** Next.js, React, TypeScript, Tailwind CSS, Monaco Editor
**Backend:** FastAPI (Python)
**AI layer:** LLM (OpenAI / Gemini / Claude — provider-agnostic interface), Speech-to-Text,
Text-to-Speech
**Database:** PostgreSQL
**Auth:** Clerk or Auth.js
**Storage:** Cloudinary or Supabase Storage (resumes, recordings)
**Deployment:** Vercel (frontend), Railway/Render (backend), Supabase (database)

**Suggested repo structure:**
```
/frontend        → Next.js app (interview UI, editor, dashboard, reports)
/backend         → FastAPI app
  /routers       → interview, coding, resume, report endpoints
  /services      → llm_service, tts_service, stt_service, scoring_service
  /models        → SQLAlchemy models (User, Interview, Question, Response, Report)
/shared          → shared types/schemas (OpenAPI-generated client optional)
```

---

## 6. DATA MODEL SKETCH (starting point, expand as needed)

- `User` — id, name, email, resume_url, target_companies[]
- `InterviewSession` — id, user_id, mode (hr/technical/coding/system_design), company_profile,
  started_at, ended_at, status
- `Question` — id, session_id, type, prompt, difficulty, parent_question_id (for follow-ups)
- `Response` — id, question_id, transcript, code_submission, audio_url, timing
- `EvaluationScore` — id, session_id, technical_score, communication_score,
  confidence_score, coding_score, overall_score, feedback_json
- `CompanyProfile` — id, name, question_style_config, difficulty_curve_config

---

## 7. DESIGN DIRECTION (UI/UX brief)

- **Tone:** futuristic, high-precision, "control room for your own performance" — not a
  generic SaaS dashboard.
- **Should feel like:** stepping into a calibrated simulator/cockpit, not chatting with
  a chatbot.
- Real-time signals (voice activity, confidence, timer, difficulty level) should read
  like live instrumentation, not decorative widgets.
- Reports should be scannable in under 10 seconds for the headline score, with depth
  available on demand.
- Motion should be purposeful (voice waveform pulsing while AI speaks/listens,
  smooth state transitions between question → answer → feedback), not decorative.

---

## 8. BUILD PHASES (recommended order)

1. **Phase 1 — Core loop (text-only):** session creation → LLM asks question → user
   types answer → LLM generates follow-up → basic scoring → text report.
2. **Phase 2 — Coding round:** Monaco editor + test case runner + AI code review.
3. **Phase 3 — Voice:** TTS for questions, STT for answers, communication analysis.
4. **Phase 4 — Resume personalization:** resume parsing → personalized question
   generation.
5. **Phase 5 — Company profiles + stress mode + advanced report.**
6. **Phase 6 — Optional webcam analysis, whiteboard mode, interview memory.**

---

## 9. HOW TO USE THIS PROMPT

When resuming work, give the AI:
1. This document (full context of the vision).
2. The current phase you're working on.
3. Any existing code/files from the last session.
4. A specific ask ("build the FastAPI endpoint for X", "build the interview UI screen for Y").

This keeps every future session grounded in the same shared spec, even across different
tools or sessions.
