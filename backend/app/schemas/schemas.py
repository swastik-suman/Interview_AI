from pydantic import BaseModel
from typing import Optional


class StartSessionRequest(BaseModel):
    user_name: str = "Candidate"
    mode: str = "technical"          # hr | technical | coding | system_design
    company_profile: str = "General"
    resume_text: Optional[str] = None


class StartSessionResponse(BaseModel):
    session_id: str
    first_question_id: str
    first_question: str
    difficulty: int


class AnswerRequest(BaseModel):
    session_id: str
    question_id: str
    transcript: str
    code_submission: Optional[str] = None


class AnswerResponse(BaseModel):
    feedback_summary: str
    strengths: list[str]
    improvements: list[str]
    next_question_id: str
    next_question: str
    difficulty: int
    is_follow_up: bool


class ReportResponse(BaseModel):
    overall_score: float
    technical_score: float
    communication_score: float
    confidence_score: float
    coding_score: float
    improvements: list[str]
    recommended_topics: list[str]
