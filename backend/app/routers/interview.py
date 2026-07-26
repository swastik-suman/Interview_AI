from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session as DBSession

from app.database import get_db
from app.limiter import limiter
from app.models.models import User, InterviewSession, Question, Response as ResponseModel
from app.schemas.schemas import (
    StartSessionRequest, StartSessionResponse, AnswerRequest, AnswerResponse,
)
from app.services import interview_service

router = APIRouter(prefix="/api/interview", tags=["interview"])


@router.post("/start", response_model=StartSessionResponse)
@limiter.limit("10/minute")
async def start_session(request: Request, payload: StartSessionRequest, db: DBSession = Depends(get_db)):
    user = User(
        name=payload.user_name,
        resume_text=payload.resume_text,
        target_company=payload.company_profile,
    )
    db.add(user)
    db.flush()

    question_text, difficulty = await interview_service.generate_first_question(
        mode=payload.mode, company=payload.company_profile, resume_text=payload.resume_text,
    )

    session = InterviewSession(
        user_id=user.id, mode=payload.mode,
        company_profile=payload.company_profile, difficulty=difficulty,
    )
    db.add(session)
    db.flush()

    question = Question(
        session_id=session.id, type=payload.mode,
        prompt=question_text, difficulty=difficulty,
    )
    db.add(question)
    db.commit()

    return StartSessionResponse(
        session_id=session.id,
        first_question_id=question.id,
        first_question=question_text,
        difficulty=difficulty,
    )


@router.post("/answer", response_model=AnswerResponse)
@limiter.limit("20/minute")
async def submit_answer(request: Request, payload: AnswerRequest, db: DBSession = Depends(get_db)):
    session = db.get(InterviewSession, payload.session_id)
    question = db.get(Question, payload.question_id)
    if not session or not question:
        raise HTTPException(404, "Session or question not found")

    response = ResponseModel(
        question_id=question.id,
        transcript=payload.transcript,
        code_submission=payload.code_submission,
    )
    db.add(response)

    evaluation = await interview_service.evaluate_answer(question.prompt, payload.transcript)

    next_question_text, new_difficulty, is_follow_up = await interview_service.generate_followup(
        mode=session.mode, company=session.company_profile,
        previous_question=question.prompt, answer=payload.transcript,
        difficulty=session.difficulty,
    )

    session.difficulty = new_difficulty
    next_question = Question(
        session_id=session.id,
        parent_question_id=question.id if is_follow_up else None,
        type=session.mode,
        prompt=next_question_text,
        difficulty=new_difficulty,
    )
    db.add(next_question)
    db.commit()

    return AnswerResponse(
        feedback_summary=evaluation.get("feedback_summary", ""),
        strengths=evaluation.get("strengths", []),
        improvements=evaluation.get("improvements", []),
        next_question_id=next_question.id,
        next_question=next_question_text,
        difficulty=new_difficulty,
        is_follow_up=is_follow_up,
    )
