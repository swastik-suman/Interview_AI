import statistics
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session as DBSession
from sqlalchemy import select

from app.database import get_db
from app.limiter import limiter
from app.models.models import InterviewSession, Question, Response as ResponseModel, EvaluationScore
from app.schemas.schemas import ReportResponse
from app.services import interview_service

router = APIRouter(prefix="/api/report", tags=["report"])


@router.get("/{session_id}", response_model=ReportResponse)
@limiter.limit("10/minute")
async def get_report(request: Request, session_id: str, db: DBSession = Depends(get_db)):
    session = db.get(InterviewSession, session_id)
    if not session:
        raise HTTPException(404, "Session not found")

    questions = db.execute(
        select(Question).where(Question.session_id == session_id)
    ).scalars().all()

    tech_scores, comm_scores, conf_scores = [], [], []
    improvements: list[str] = []

    for q in questions:
        resp = db.execute(
            select(ResponseModel).where(ResponseModel.question_id == q.id)
        ).scalar_one_or_none()
        if not resp:
            continue
        evaluation = await interview_service.evaluate_answer(q.prompt, resp.transcript)
        tech_scores.append(float(evaluation.get("technical_score", 6)))
        comm_scores.append(float(evaluation.get("communication_score", 6)))
        conf_scores.append(float(evaluation.get("confidence_score", 6)))
        improvements.extend(evaluation.get("improvements", []))

    def avg(vals):
        return round(statistics.fmean(vals), 1) if vals else 0.0

    technical = avg(tech_scores)
    communication = avg(comm_scores)
    confidence = avg(conf_scores)
    coding = 0.0  # populated once the coding round (Phase 2) is wired in
    overall = round(statistics.fmean([v for v in [technical, communication, confidence] if v]) if any([technical, communication, confidence]) else 0.0, 1)

    score_row = EvaluationScore(
        session_id=session_id,
        technical_score=technical,
        communication_score=communication,
        confidence_score=confidence,
        coding_score=coding,
        overall_score=overall,
        feedback_json={"improvements": improvements[:5]},
    )
    db.add(score_row)
    session.status = "completed"
    db.commit()

    return ReportResponse(
        overall_score=overall,
        technical_score=technical,
        communication_score=communication,
        confidence_score=confidence,
        coding_score=coding,
        improvements=list(dict.fromkeys(improvements))[:5] or ["Keep practicing — no answers recorded yet."],
        recommended_topics=_recommend_topics(session.mode, technical),
    )


def _recommend_topics(mode: str, technical_score: float) -> list[str]:
    if technical_score >= 8:
        return ["System design deep dives", "Advanced concurrency patterns"]
    if technical_score >= 6:
        return ["Core DSA patterns (sliding window, two pointers)", "Database indexing fundamentals"]
    return ["Data structures & algorithms basics", "Operating systems fundamentals", "Practice explaining answers out loud"]
