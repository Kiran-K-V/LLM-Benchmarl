import logging
import time

import httpx
from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.schemas import EvaluateRequest
from app.services.netra import run_evaluation, run_workflow_evaluation, parse_results
from app.db.runs import create_run, update_run, get_run
from app.db.results import save_results, get_results
from app.db.evaluators import save_evaluator_results, get_evaluator_results
from app.config import get_settings

logger = logging.getLogger(__name__)
router = APIRouter()

INITIAL_POLL_INTERVAL_SEC = 2
MAX_POLL_INTERVAL_SEC = 10
MAX_POLL_DURATION_SEC = 180


def _run_evaluation_background(run_id: str, model_id: str, dataset_id: str, workflow_type: str | None = None):
    """Background task: run the Netra evaluation, poll for results, save to DB."""
    try:
        if workflow_type == "flight_search":
            result = run_workflow_evaluation(model_id, dataset_id)
        else:
            result = run_evaluation(model_id, dataset_id)

        if "error" in result:
            logger.error("Evaluation error for run=%s: %s", run_id, result["error"])
            update_run(run_id, {"status": "failed"})
            return

        netra_run_id = result.get("run_id", "")
        if not netra_run_id:
            logger.error("No netra_run_id returned for run=%s", run_id)
            update_run(run_id, {"status": "failed"})
            return

        update_run(run_id, {"netra_run_id": netra_run_id, "status": "running"})
        _poll_and_save_results(run_id, netra_run_id)

    except Exception:
        logger.exception("Background evaluation failed for run=%s", run_id)
        update_run(run_id, {"status": "failed"})


def _poll_and_save_results(run_id: str, netra_run_id: str):
    """Poll Netra for evaluation results with exponential backoff, reusing a single HTTP client."""
    settings = get_settings()
    deadline = time.monotonic() + MAX_POLL_DURATION_SEC
    interval = INITIAL_POLL_INTERVAL_SEC

    with httpx.Client(timeout=30.0, http2=True) as client:
        while time.monotonic() < deadline:
            try:
                resp = client.get(
                    f"{settings.NETRA_BASE_URL}/evaluations/run/{netra_run_id}",
                    headers={"x-api-key": settings.NETRA_API_KEY},
                )
                resp.raise_for_status()
                netra_resp = resp.json()

                parsed = parse_results(netra_resp)

                if parsed["status"] == "completed" and parsed.get("evaluation_status") == "completed":
                    save_results(run_id, parsed["summary"], parsed["raw_response"])
                    save_evaluator_results(run_id, parsed["evaluators"])
                    update_run(run_id, {
                        "status": "completed",
                        "netra_redirect_url": parsed.get("redirect_url", ""),
                    })
                    return

            except Exception:
                logger.warning("Poll failed for run=%s, retrying in %ds", run_id, interval)

            time.sleep(interval)
            interval = min(interval * 1.5, MAX_POLL_INTERVAL_SEC)

    logger.error("Polling timed out for run=%s netra_run_id=%s", run_id, netra_run_id)
    update_run(run_id, {"status": "failed"})


@router.post("/evaluate")
async def start_evaluation(req: EvaluateRequest, background_tasks: BackgroundTasks):
    settings = get_settings()
    run = create_run(req.model_id, req.model_name)
    run_id = run["id"]

    update_run(run_id, {"status": "running"})

    background_tasks.add_task(
        _run_evaluation_background,
        run_id,
        req.model_id,
        settings.NETRA_DATASET_ID,
        req.workflow_type,
    )

    return {
        "run_id": run_id,
        "status": "running",
    }


@router.get("/evaluate/{run_id}")
async def poll_evaluation(run_id: str):
    run = get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")

    if run["status"] == "failed":
        return {"run_id": run_id, "status": "failed"}

    if run["status"] in ("pending", "running"):
        return {"run_id": run_id, "status": run["status"]}

    results = get_results(run_id)
    evals = get_evaluator_results(run_id)
    return {
        "run_id": run_id,
        "status": "completed",
        "results": results,
        "evaluator_results": evals,
        "netra_redirect_url": run.get("netra_redirect_url"),
    }


@router.get("/workflow-graph")
async def get_workflow_graph():
    """Return the most recent workflow execution graph for visualization."""
    from app.services.flight_agent import get_last_workflow_graph
    graph = get_last_workflow_graph()
    if not graph:
        return {"graph": None}
    return {"graph": graph}
