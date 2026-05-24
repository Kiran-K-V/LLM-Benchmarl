"""
Multi-provider model fetcher.

Fetches available models from OpenAI, Anthropic, and Google concurrently.
Results are cached in-memory with a configurable TTL.
"""

import asyncio
import time
import logging

import httpx

from app.config import get_settings

logger = logging.getLogger(__name__)

OPENAI_EXCLUDE_PATTERNS = [
    "instruct", "realtime", "audio", "tts", "whisper",
    "dall", "embedding", "moderation", "babbage", "davinci",
]

GEMINI_INCLUDE_PREFIXES = ["gemini"]

_cache: dict = {"data": None, "ts": 0}
CACHE_TTL = 300


async def _fetch_openai_models(client: httpx.AsyncClient, api_key: str) -> list[dict]:
    resp = await client.get(
        "https://api.openai.com/v1/models",
        headers={"Authorization": f"Bearer {api_key}"},
    )
    resp.raise_for_status()
    data = resp.json()

    models = data.get("data", [])
    filtered = []
    for m in models:
        mid = m.get("id", "").lower()
        if "gpt" not in mid and "o1" not in mid and "o3" not in mid and "o4" not in mid:
            continue
        if any(pat in mid for pat in OPENAI_EXCLUDE_PATTERNS):
            continue
        filtered.append({
            "id": m["id"],
            "created": m.get("created", 0),
            "provider": "openai",
        })

    filtered.sort(key=lambda x: x["created"], reverse=True)
    return filtered


async def _fetch_anthropic_models(client: httpx.AsyncClient, api_key: str) -> list[dict]:
    resp = await client.get(
        "https://api.anthropic.com/v1/models",
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
        },
    )
    resp.raise_for_status()
    data = resp.json()

    models = data.get("data", [])
    filtered = []
    for m in models:
        mid = m.get("id", "")
        created_at = m.get("created_at", "")
        created_int = 0
        if isinstance(created_at, str) and "T" in created_at:
            created_int = int(created_at.split("T")[0].replace("-", ""))
        filtered.append({
            "id": mid,
            "created": created_int,
            "provider": "anthropic",
        })

    filtered.sort(key=lambda x: x["id"], reverse=True)
    return filtered


async def _fetch_gemini_models(client: httpx.AsyncClient, api_key: str) -> list[dict]:
    resp = await client.get(
        "https://generativelanguage.googleapis.com/v1beta/models",
        params={"key": api_key},
    )
    resp.raise_for_status()
    data = resp.json()

    models = data.get("models", [])
    filtered = []
    for m in models:
        name = m.get("name", "")
        model_id = name.replace("models/", "") if name.startswith("models/") else name
        mid_lower = model_id.lower()

        if not any(mid_lower.startswith(prefix) for prefix in GEMINI_INCLUDE_PREFIXES):
            continue
        if "embedding" in mid_lower or "aqa" in mid_lower or "bison" in mid_lower:
            continue

        supported_methods = m.get("supportedGenerationMethods", [])
        if "generateContent" not in supported_methods:
            continue

        filtered.append({
            "id": model_id,
            "created": 0,
            "provider": "google",
        })

    filtered.sort(key=lambda x: x["id"], reverse=True)
    return filtered


async def fetch_models() -> list[dict]:
    now = time.time()
    if _cache["data"] and (now - _cache["ts"]) < CACHE_TTL:
        return _cache["data"]

    settings = get_settings()

    providers: list[tuple[str, any, str]] = []
    if settings.OPENAI_API_KEY:
        providers.append(("openai", _fetch_openai_models, settings.OPENAI_API_KEY))
    if settings.ANTHROPIC_API_KEY:
        providers.append(("anthropic", _fetch_anthropic_models, settings.ANTHROPIC_API_KEY))
    if settings.GOOGLE_API_KEY:
        providers.append(("google", _fetch_gemini_models, settings.GOOGLE_API_KEY))

    all_models: list[dict] = []

    async with httpx.AsyncClient(timeout=15.0) as client:
        tasks = [fetcher(client, key) for _, fetcher, key in providers]
        results = await asyncio.gather(*tasks, return_exceptions=True)

    for (name, _, _), result in zip(providers, results):
        if isinstance(result, Exception):
            logger.warning("Failed to fetch models from %s: %s", name, result)
        else:
            all_models.extend(result)

    _cache["data"] = all_models
    _cache["ts"] = now
    return all_models
