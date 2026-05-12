from fastapi import APIRouter, HTTPException
from app.services.openai_models import fetch_models

router = APIRouter()


@router.get("/models")
async def get_models():
    try:
        models = await fetch_models()
        return {"models": models}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch models: {str(e)}")
