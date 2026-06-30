"""LLM using Google Gemini - free tier, no credit card needed."""
from functools import lru_cache

@lru_cache(maxsize=1)
def get_llm():
    from app.core.config import settings
    from langchain_google_genai import ChatGoogleGenerativeAI
    return ChatGoogleGenerativeAI(
        model=settings.LLM_MODEL or "gemini-1.5-flash",
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0,
    )
