"""
Database engine + session setup.

Uses SQLite by default (zero-config, perfect for local dev / demo).
Swap DATABASE_URL in .env to a Postgres URL for production
(e.g. postgresql+psycopg2://user:pass@host:5432/interview_ai) — no code
changes needed since we only use SQLAlchemy's generic engine/session API.
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./interview_ai.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
