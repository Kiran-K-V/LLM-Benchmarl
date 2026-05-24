"""
Provider-aware LLM client factory.

Detects the provider from a model ID and routes calls to the correct SDK
(OpenAI, Anthropic, or Google Gemini).

IMPORTANT: SDK imports are deferred to function call time so that Netra.init()
can patch them before first use. Importing at module level causes Netra to miss
the Anthropic client's response metadata hooks (token usage, cost).
"""

import logging
from typing import Callable

from app.config import get_settings

logger = logging.getLogger(__name__)

_openai_client = None
_anthropic_client = None
_gemini_client = None


def _get_openai_client():
    global _openai_client
    if _openai_client is None:
        from openai import OpenAI
        settings = get_settings()
        _openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)
    return _openai_client


def _get_anthropic_client():
    global _anthropic_client
    if _anthropic_client is None:
        from anthropic import Anthropic
        settings = get_settings()
        _anthropic_client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    return _anthropic_client


def _get_gemini_client():
    global _gemini_client
    if _gemini_client is None:
        from google import genai
        settings = get_settings()
        _gemini_client = genai.Client(api_key=settings.GOOGLE_API_KEY)
    return _gemini_client


def _detect_provider(model_id: str) -> str:
    mid = model_id.lower()
    if mid.startswith("claude") or "anthropic" in mid:
        return "anthropic"
    if mid.startswith("gemini") or "google" in mid:
        return "google"
    return "openai"


def _chat_openai(model_id: str, messages: list[dict]) -> str:
    client = _get_openai_client()
    response = client.chat.completions.create(model=model_id, messages=messages)
    return response.choices[0].message.content or ""


def _chat_anthropic(model_id: str, messages: list[dict]) -> str:
    client = _get_anthropic_client()

    system_text = ""
    user_messages = []
    for msg in messages:
        if msg["role"] == "system":
            system_text += msg["content"] + "\n"
        else:
            user_messages.append(msg)

    kwargs: dict = {
        "model": model_id,
        "max_tokens": 4096,
        "messages": user_messages,
    }
    if system_text.strip():
        kwargs["system"] = system_text.strip()

    response = client.messages.create(**kwargs)
    return response.content[0].text


def _chat_gemini(model_id: str, messages: list[dict]) -> str:
    client = _get_gemini_client()
    from google import genai

    system_text = ""
    contents: list[dict] = []
    for msg in messages:
        if msg["role"] == "system":
            system_text += msg["content"] + "\n"
        else:
            role = "user" if msg["role"] == "user" else "model"
            contents.append({"role": role, "parts": [{"text": msg["content"]}]})

    config = None
    if system_text.strip():
        config = genai.types.GenerateContentConfig(
            system_instruction=system_text.strip(),
        )

    response = client.models.generate_content(
        model=model_id,
        contents=contents,
        config=config,
    )
    return response.text or ""


_PROVIDER_FN: dict[str, Callable] = {
    "openai": _chat_openai,
    "anthropic": _chat_anthropic,
    "google": _chat_gemini,
}


def chat_completion(model_id: str, messages: list[dict]) -> str:
    """Send a chat completion request to the appropriate provider."""
    provider = _detect_provider(model_id)
    fn = _PROVIDER_FN[provider]
    return fn(model_id, messages)


def make_simple_task(model_id: str) -> Callable[[str], str]:
    """Return a task(input) -> output callable for any supported provider."""
    def _task(input_text: str) -> str:
        return chat_completion(
            model_id,
            [{"role": "user", "content": str(input_text)}],
        )
    return _task
