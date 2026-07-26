"""
Provider-agnostic LLM interface.

Why this exists: the master prompt deliberately keeps the LLM choice
open ("OpenAI, Gemini, or another compatible model"). Every part of the
app talks to `LLMProvider.generate(...)` and never to a specific vendor
SDK, so swapping providers is a one-line env change.

Set in .env:
    LLM_PROVIDER=mock        # works with zero setup, deterministic-ish heuristic responses
    LLM_PROVIDER=anthropic   # requires ANTHROPIC_API_KEY
    LLM_PROVIDER=openai      # requires OPENAI_API_KEY
    LLM_PROVIDER=groq        # requires GROQ_API_KEY (free tier, no credit card needed)
"""
import os
import json
import random
import httpx
from abc import ABC, abstractmethod


class LLMProvider(ABC):
    @abstractmethod
    async def generate(self, system: str, prompt: str) -> str:
        """Return raw text completion for the given system + user prompt."""
        raise NotImplementedError


class AnthropicProvider(LLMProvider):
    def __init__(self):
        self.api_key = os.environ["ANTHROPIC_API_KEY"]
        self.model = os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-6")

    async def generate(self, system: str, prompt: str) -> str:
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": self.api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": self.model,
                    "max_tokens": 800,
                    "system": system,
                    "messages": [{"role": "user", "content": prompt}],
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return "".join(b["text"] for b in data["content"] if b["type"] == "text")


class OpenAIProvider(LLMProvider):
    def __init__(self):
        self.api_key = os.environ["OPENAI_API_KEY"]
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o")

    async def generate(self, system: str, prompt: str) -> str:
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": prompt},
                    ],
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]


class GroqProvider(LLMProvider):
    """
    Free-tier real LLM. Groq gives free API keys (no credit card) with a
    generous rate-limited quota, and exposes an OpenAI-compatible chat
    completions endpoint, so the request shape mirrors OpenAIProvider.
    Get a key at https://console.groq.com/keys
    """
    def __init__(self):
        self.api_key = os.environ["GROQ_API_KEY"]
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    async def generate(self, system: str, prompt: str) -> str:
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": prompt},
                    ],
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]


class MockProvider(LLMProvider):
    """
    Zero-setup local provider. Not a real LLM — a small rule-based
    generator so the whole app is runnable and demoable with no API key.
    Replace with Anthropic/OpenAI for real adaptive behavior.
    """

    FOLLOW_UPS = [
        "Interesting — what trade-off did you consider before landing on that?",
        "What would break first if this had to scale 10x?",
        "Why that choice specifically, over the more obvious alternative?",
        "Walk me through what happens when that fails in production.",
        "How did you validate that this was actually the right call?",
    ]

    TOPIC_QUESTIONS = {
        "hr": [
            "Tell me about yourself.",
            "Describe a time you disagreed with a teammate. How did you handle it?",
            "What's a mistake you made recently, and what did you learn?",
        ],
        "technical": [
            "Explain the difference between a process and a thread.",
            "How would you design a rate limiter?",
            "What happens when you type a URL into a browser and hit enter?",
        ],
        "coding": [
            "Given an array, find the longest subarray with a sum equal to k.",
            "Reverse a linked list in place.",
            "Detect a cycle in a directed graph.",
        ],
        "system_design": [
            "Design a URL shortener that handles 10M requests/day.",
            "Design a real-time chat application.",
        ],
    }

    async def generate(self, system: str, prompt: str) -> str:
        # Very naive heuristic: if the prompt looks like a "generate next
        # question" request, return JSON matching what interview_service expects.
        if '"next_question"' in prompt or "follow-up" in prompt.lower():
            return json.dumps({
                "next_question": random.choice(self.FOLLOW_UPS),
                "is_follow_up": True,
            })
        if "feedback" in prompt.lower() or "evaluate" in prompt.lower():
            return json.dumps({
                "feedback_summary": "Solid structure, but you could be more specific about the 'why'.",
                "strengths": ["Clear explanation of the approach", "Good use of a concrete example"],
                "improvements": ["Quantify the impact", "Mention alternatives you considered"],
                "technical_score": round(random.uniform(6.0, 8.5), 1),
                "communication_score": round(random.uniform(6.5, 9.0), 1),
                "confidence_score": round(random.uniform(6.0, 8.8), 1),
            })
        mode = "technical"
        for key in self.TOPIC_QUESTIONS:
            if key in prompt.lower():
                mode = key
        return random.choice(self.TOPIC_QUESTIONS[mode])


def get_provider() -> LLMProvider:
    provider = os.getenv("LLM_PROVIDER", "mock").lower()
    if provider == "anthropic":
        return AnthropicProvider()
    if provider == "openai":
        return OpenAIProvider()
    if provider == "groq":
        return GroqProvider()
    return MockProvider()
