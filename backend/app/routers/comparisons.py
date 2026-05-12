from fastapi import APIRouter, HTTPException
from app.schemas import ComparisonRequest
from app.db.runs import get_run
from app.db.results import get_results
from app.db.evaluators import get_evaluator_results
from app.db.comparisons import save_comparison, list_comparisons
from app.services.verdict import compute_verdict

router = APIRouter()


@router.post("/comparisons")
async def create_comparison(req: ComparisonRequest):
    baseline_run = get_run(req.baseline_run_id)
    challenger_run = get_run(req.challenger_run_id)

    if not baseline_run or not challenger_run:
        raise HTTPException(status_code=404, detail="Run not found")

    baseline_results = get_results(req.baseline_run_id)
    challenger_results = get_results(req.challenger_run_id)

    if not baseline_results or not challenger_results:
        raise HTTPException(status_code=400, detail="Both runs must have results")

    verdict_data = compute_verdict(baseline_results, challenger_results)

    comparison = save_comparison(
        baseline_run_id=req.baseline_run_id,
        challenger_run_id=req.challenger_run_id,
        verdict=verdict_data["verdict"],
        summary_text=verdict_data["summary_text"],
    )

    baseline_evals = get_evaluator_results(req.baseline_run_id)
    challenger_evals = get_evaluator_results(req.challenger_run_id)

    return {
        **comparison,
        "baseline_run": {**baseline_run, "results": baseline_results, "evaluator_results": baseline_evals},
        "challenger_run": {**challenger_run, "results": challenger_results, "evaluator_results": challenger_evals},
        "diffs": verdict_data["diffs"],
    }


@router.get("/comparisons")
async def get_comparisons():
    comps = list_comparisons()
    enriched = []
    for c in comps:
        baseline_run = get_run(c["baseline_run_id"])
        challenger_run = get_run(c["challenger_run_id"])
        baseline_results = get_results(c["baseline_run_id"]) if baseline_run else None
        challenger_results = get_results(c["challenger_run_id"]) if challenger_run else None
        baseline_evals = get_evaluator_results(c["baseline_run_id"]) if baseline_run else []
        challenger_evals = get_evaluator_results(c["challenger_run_id"]) if challenger_run else []
        enriched.append({
            **c,
            "baseline_run": {**(baseline_run or {}), "results": baseline_results, "evaluator_results": baseline_evals},
            "challenger_run": {**(challenger_run or {}), "results": challenger_results, "evaluator_results": challenger_evals},
        })
    return {"comparisons": enriched}
