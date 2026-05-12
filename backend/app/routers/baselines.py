from fastapi import APIRouter, HTTPException
from app.db.runs import list_runs, delete_baseline, get_run
from app.db.results import get_results
from app.db.evaluators import get_evaluator_results

router = APIRouter()


@router.get("/baselines")
async def get_baselines():
    runs = list_runs(baseline_only=True)
    enriched = []
    for run in runs:
        results = get_results(run["id"])
        evals = get_evaluator_results(run["id"])
        enriched.append({
            **run,
            "results": results,
            "evaluator_results": evals,
        })
    return {"baselines": enriched}


@router.delete("/baselines/{run_id}")
async def remove_baseline(run_id: str):
    run = get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    delete_baseline(run_id)
    return {"success": True}
