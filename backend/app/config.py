from pathlib import Path
from pydantic_settings import BaseSettings
from functools import lru_cache

_PROJECT_ROOT = Path(__file__).resolve().parents[2]
_ENV_FILE = _PROJECT_ROOT / ".env"


class Settings(BaseSettings):
    NEXT_PUBLIC_SUPABASE_URL: str = ""
    NEXT_PUBLIC_SUPABASE_ANON_KEY: str = ""
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    GOOGLE_API_KEY: str = ""
    NETRA_API_KEY: str = ""
    NETRA_OTLP_ENDPOINT: str = "https://api.demo.getnetra.ai/telemetry"
    NETRA_DATASET_ID: str = "6b3c66b9-5be9-430b-a1a3-3e6b145fe67d"
    NETRA_BASE_URL: str = "https://api.demo.getnetra.ai"

    model_config = {
        "env_file": str(_ENV_FILE),
        "extra": "ignore",
    }


@lru_cache
def get_settings() -> Settings:
    return Settings()
