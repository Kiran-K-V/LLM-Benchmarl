from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import models, evaluate, runs, baselines, comparisons
from app.services.netra import init_netra


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_netra()
    yield
    try:
        from netra import Netra
        Netra.shutdown()
    except Exception:
        pass


app = FastAPI(
    title="LLM Regression Guard API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(models.router, prefix="/api")
app.include_router(evaluate.router, prefix="/api")
app.include_router(runs.router, prefix="/api")
app.include_router(baselines.router, prefix="/api")
app.include_router(comparisons.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok"}
