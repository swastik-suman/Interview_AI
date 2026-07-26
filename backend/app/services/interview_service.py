"""
Orchestrates the interview loop: first question -> answer -> adaptive
follow-up or new topic -> scoring -> final report.

This is Phase 1 (text-only core loop) from the master prompt. Voice,
webcam, and full resume parsing hook into `generate_first_question` and
`evaluate_answer` in later phases without changing the API surface.
"""
import json
from app.services.llm_providers import get_provider

SYSTEM_PROMPT = (
    "You are an experienced technical interviewer at {company}. Ask sharp, "
    "realistic interview questions for the '{mode}' round. When the "
    "candidate answers, probe deeper with a specific follow-up grounded in "
    "what they actually said. Be concise, direct, and never generic."
)


async def generate_first_question(mode: str, company: str, resume_text: str | None) -> tuple[str, int]:
    provider = get_provider()
    system = SYSTEM_PROMPT.format(company=company, mode=mode)
    resume_hint = f"\nCandidate resume excerpt:\n{resume_text[:1500]}" if resume_text else ""
    prompt = (
        f"Ask the opening question for a '{mode}' interview round.{resume_hint}\n"
        f"Return ONLY the question text, nothing else."
    )
    question = await provider.generate(system, prompt)
    return question.strip().strip('"'), 2  # starting difficulty


async def generate_followup(mode: str, company: str, previous_question: str, answer: str, difficulty: int) -> tuple[str, int, bool]:
    provider = get_provider()
    system = SYSTEM_PROMPT.format(company=company, mode=mode)
    prompt = (
        f"Previous question: {previous_question}\n"
        f"Candidate's answer: {answer}\n\n"
        "Decide whether to ask a deeper follow-up on this same answer, or "
        "move to a new question, based on how complete the answer was. "
        'Respond ONLY as JSON: {"next_question": "...", "is_follow_up": true|false}'
    )
    raw = await provider.generate(system, prompt)
    try:
        data = json.loads(raw)
        next_question = data["next_question"]
        is_follow_up = bool(data.get("is_follow_up", True))
    except (json.JSONDecodeError, KeyError):
        next_question = raw.strip()
        is_follow_up = True

    # Simple adaptive difficulty: strong-looking answers escalate, short/weak ones hold steady.
    new_difficulty = min(5, difficulty + 1) if len(answer.split()) > 40 else difficulty
    return next_question, new_difficulty, is_follow_up


async def evaluate_answer(question: str, answer: str) -> dict:
    provider = get_provider()
    system = (
        "You are grading a single interview answer. Be specific and "
        "constructive, never just 'correct' or 'wrong'."
    )
    prompt = (
        f"Question: {question}\nAnswer: {answer}\n\n"
        'Evaluate and respond ONLY as JSON: {"feedback_summary": "...", '
        '"strengths": ["...", "..."], "improvements": ["...", "..."], '
        '"technical_score": 0-10, "communication_score": 0-10, "confidence_score": 0-10}'
    )
    raw = await provider.generate(system, prompt)
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {
            "feedback_summary": raw.strip()[:400],
            "strengths": [],
            "improvements": [],
            "technical_score": 6.0,
            "communication_score": 6.0,
            "confidence_score": 6.0,
        }
