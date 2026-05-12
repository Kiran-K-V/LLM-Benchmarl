import time
import logging
import httpx
from app.config import get_settings

logger = logging.getLogger(__name__)

EXCLUDE_PATTERNS = [
    "instruct", "realtime", "audio", "tts", "whisper",
    "dall", "embedding", "moderation", "babbage", "davinci",
]

_cache: dict = {"data": None, "ts": 0}
CACHE_TTL = 300


async def _fetch_openai_models(api_key: str) -> list[dict]:
    async with httpx.AsyncClient(timeout=15.0) as client:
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
        if any(pat in mid for pat in EXCLUDE_PATTERNS):
            continue
        filtered.append({
            "id": m["id"],
            "created": m.get("created", 0),
            "provider": "openai",
        })

    filtered.sort(key=lambda x: x["created"], reverse=True)
    return filtered


async def _fetch_anthropic_models(api_key: str) -> list[dict]:
    async with httpx.AsyncClient(timeout=15.0) as client:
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
        filtered.append({
            "id": mid,
            "created": int(m.get("created_at", "0").split("T")[0].replace("-", "")) if isinstance(m.get("created_at"), str) else 0,
            "provider": "anthropic",
        })

    filtered.sort(key=lambda x: x["id"], reverse=True)
    return filtered


async def _fetch_google_models(api_key: str) -> list[dict]:
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}",
        )
        resp.raise_for_status()
        data = resp.json()

    models = data.get("models", [])
    filtered = []
    for m in models:
        name = m.get("name", "")
        display_name = m.get("displayName", "")
        model_id = name.replace("models/", "")
        if "gemini" not in model_id.lower():
            continue
        if any(pat in model_id.lower() for pat in ["embedding", "aqa", "code"]):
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
    all_models: list[dict] = []

    providers = []
    if settings.OPENAI_API_KEY:
        providers.append(("openai", _fetch_openai_models, settings.OPENAI_API_KEY))
    if settings.ANTHROPIC_API_KEY:
        providers.append(("anthropic", _fetch_anthropic_models, settings.ANTHROPIC_API_KEY))
    if settings.GOOGLE_API_KEY:
        providers.append(("google", _fetch_google_models, settings.GOOGLE_API_KEY))

    for name, fetcher, key in providers:
        try:
            models = await fetcher(key)
            all_models.extend(models)
        except Exception:
            logger.warning("Failed to fetch models from %s", name, exc_info=True)

    _cache["data"] = all_models
    _cache["ts"] = now
    return all_models
