from fastapi import APIRouter, HTTPException
from app.schemas import RunPatchRequest
from app.db.runs import list_runs, get_run, update_run, set_baseline
from app.db.results import get_results
from app.db.evaluators import get_evaluator_results

router = APIRouter()


@router.get("/runs")
async def get_runs(model_id: str | None = None, baseline_only: bool = False):
    runs = list_runs(model_id=model_id, baseline_only=baseline_only)
    enriched = []
    for run in runs:
        results = get_results(run["id"])
        evals = get_evaluator_results(run["id"])
        enriched.append({
            **run,
            "results": results,
            "evaluator_results": evals,
        })
    return {"runs": enriched}


@router.get("/runs/{run_id}")
async def get_single_run(run_id: str):
    run = get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    results = get_results(run_id)
    evals = get_evaluator_results(run_id)
    return {
        **run,
        "results": results,
        "evaluator_results": evals,
    }


@router.patch("/runs/{run_id}")
async def patch_run(run_id: str, req: RunPatchRequest):
    run = get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")

    updates = {}
    if req.is_baseline is not None:
        updates["is_baseline"] = req.is_baseline
    if req.baseline_note is not None:
        updates["baseline_note"] = req.baseline_note

    if not updates:
        return run

    updated = update_run(run_id, updates)
    return updated
