🔗 **Live Demo:** https://interview-ai-xi-pearl.vercel.app
# INTERVIEW.AI — AI Interview Simulator

Phase 1 of the master prompt is built and working end-to-end: a real Next.js
frontend talking to a real FastAPI backend, with an adaptive question →
answer → follow-up → scored report loop. See
`AI_Interview_Simulator_Master_Prompt.md` for the full product spec and
remaining phases.

```
interview-ai/
├── AI_Interview_Simulator_Master_Prompt.md   ← full spec, reuse in future sessions
├── backend/      ← FastAPI
└── frontend/     ← Next.js (App Router) + Tailwind + Monaco
```

## What's working right now

- Start a session (HR / Technical / Coding / System Design, with a company
  profile like Atlassian or Google)
- Optional resume upload (PDF) → personalizes questions
- AI asks a question → you answer → AI gives structured feedback + a
  grounded follow-up → difficulty adapts
- Coding round has a real Monaco editor (Python / JS / C++)
- End-of-session report with technical / communication / confidence /
  coding scores + recommended study topics
- Runs with **zero API keys** out of the box via a mock LLM provider, so you
  can see the whole flow immediately. Swap in Anthropic or OpenAI with one
  env var when you're ready for real adaptive intelligence.

## Run it

**Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # defaults to LLM_PROVIDER=mock, no keys needed
uvicorn app.main:app --reload --port 8000
```

**Frontend** (separate terminal)
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Visit `http://localhost:3000`.

## Turning on a real LLM

Edit `backend/.env`:
```
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
```
or
```
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
```
No other code changes needed — every part of the app talks to
`app/services/llm_providers.py`'s provider interface, never a vendor SDK
directly (see that file's docstring).

## What to build next (see master prompt §8 for the full phase plan)

- **Phase 3**: wire real TTS/STT so the AI actually speaks and you actually
  talk back (the mic button in `Transcript.tsx` is a placeholder for this).
- **Phase 2 polish**: run submitted code against real test cases (currently
  the coding panel submits code as an "answer" for LLM review, but doesn't
  execute it yet — you'll want a sandboxed code runner, e.g. Judge0 or a
  Docker-based executor).
- **Phase 5**: company-specific question-style configs (currently
  `company_profile` is passed to the LLM prompt as a string; formalize it
  into `CompanyProfile` config objects per the data model in the master
  prompt).
- **Phase 6**: webcam analysis, whiteboard mode, cross-session memory.

## Deploying

- Frontend → Vercel (set `NEXT_PUBLIC_API_URL` to your deployed backend URL)
- Backend → Railway / Render
- Swap `DATABASE_URL` in `backend/.env` to a Postgres connection string for
  production; the SQLAlchemy layer needs no other changes.
