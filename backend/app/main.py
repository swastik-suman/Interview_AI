import os

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.database import Base, engine
from app.limiter import limiter
from app.models import models  # noqa: F401  (registers tables with Base)
from app.routers import interview, resume, report

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Interview Simulator API",
    description="Backend for INTERVIEW.AI — see AI_Interview_Simulator_Master_Prompt.md for full spec.",
    version="0.1.0",
)

# Rate limiting — protects the free-tier LLM quota from being drained by
# a handful of visitors hammering the API. Adjust limits in each router
# with the @limiter.limit(...) decorator.
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS: comma-separated list of allowed origins, e.g.
#   CORS_ORIGINS=http://localhost:3000,https://your-app.vercel.app
_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000")
allowed_origins = [o.strip() for o in _origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(interview.router)
app.include_router(resume.router)
app.include_router(report.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
