import os
import re
import logging
import httpx
from openai import OpenAI
from netra import Netra
from netra.instrumentation.instruments import InstrumentSet
from app.config import get_settings

logger = logging.getLogger(__name__)

_netra_initialized = False


def init_netra():
    """Initialize Netra SDK once at startup. Must be called before OpenAI usage."""
    global _netra_initialized
    if _netra_initialized:
        return

    settings = get_settings()
    os.environ["NETRA_API_KEY"] = settings.NETRA_API_KEY
    os.environ["NETRA_OTLP_ENDPOINT"] = settings.NETRA_OTLP_ENDPOINT

    Netra.init(
        app_name="llm-regression-guard",
        environment="benchmark",
        headers=f"x-api-key={settings.NETRA_API_KEY}",
        trace_content=True,
        instruments={InstrumentSet.OPENAI},
    )
    _netra_initialized = True
    logger.info("Netra SDK initialized with OTLP endpoint: %s", settings.NETRA_OTLP_ENDPOINT)


def _make_task(model_id: str):
    """Create a task function that calls OpenAI with the given model."""
    settings = get_settings()
    client = OpenAI(api_key=settings.OPENAI_API_KEY)

    def task(input_text):
        response = client.chat.completions.create(
            model=model_id,
            messages=[{"role": "user", "content": str(input_text)}],
        )
        return response.choices[0].message.content
    return task


def run_evaluation(model_id: str, dataset_id: str) -> dict:
    """
    Run evaluation using Netra SDK's evaluation module.

    Returns dict with run_id or error.
    """
    init_netra()

    evaluation = Netra.evaluation
    if not evaluation:
        return {"error": "Netra evaluation client not initialized"}

    dataset_response = evaluation.get_dataset(dataset_id)
    if not dataset_response or not dataset_response.items:
        return {"error": f"Dataset {dataset_id} not found or empty"}

    task = _make_task(model_id)

    result = evaluation.run_test_suite(
        name=f"benchmark-{model_id}",
        data=dataset_response,
        task=task,
    )

    if not result:
        return {"error": "Evaluation run failed"}

    return {
        "run_id": result.get("runId"),
        "items": result.get("items", []),
    }


def run_workflow_evaluation(model_id: str, dataset_id: str) -> dict:
    """
    Run evaluation with the multi-stage flight search agent workflow.

    The agent uses OpenAI function calling internally, but Netra sees
    a standard single-turn task(input) -> output interface.
    """
    from app.services.flight_agent import make_flight_agent_task

    init_netra()

    evaluation = Netra.evaluation
    if not evaluation:
        return {"error": "Netra evaluation client not initialized"}

    dataset_response = evaluation.get_dataset(dataset_id)
    if not dataset_response or not dataset_response.items:
        return {"error": f"Dataset {dataset_id} not found or empty"}

    task = make_flight_agent_task(model_id)

    result = evaluation.run_test_suite(
        name=f"flight-agent-{model_id}",
        data=dataset_response,
        task=task,
    )

    if not result:
        return {"error": "Evaluation run failed"}

    return {
        "run_id": result.get("runId"),
        "items": result.get("items", []),
    }


def _extract_token_count(evaluator_results: dict) -> int:
    """Extract actual token count from Token Usage evaluator reason string."""
    for key, val in (evaluator_results or {}).items():
        if key.startswith("Token Usage"):
            reason = val.get("reason", "")
            match = re.search(r"Actual tokens\s+(\d+)", reason)
            if match:
                return int(match.group(1))
    return 0


def _extract_actual_value(reason: str, pattern: str) -> float:
    """Extract a numeric value from an evaluator reason string."""
    match = re.search(pattern, reason)
    if match:
        return float(match.group(1))
    return 0.0


def parse_results(netra_response: dict) -> dict:
    """Extract structured metrics from Netra's raw response, using actual values."""
    if not netra_response or not isinstance(netra_response, dict):
        return {"status": "unknown", "evaluation_status": "unknown", "redirect_url": "",
                "summary": {}, "evaluators": [], "raw_response": netra_response}

    data = netra_response.get("data") or netra_response

    summary = data.get("testRunSummary") or {}

    total_items = summary.get("totalItems", 0)
    passed_items = summary.get("passedItems", 0)
    failed_items = summary.get("failedItems", 0)
    duration_ms = summary.get("durationMs", 0)
    total_cost_usd = summary.get("totalCostUsd", 0.0)
    average_latency_ms = summary.get("averageLatencyMs", 0.0)
    success_rate = (passed_items / total_items * 100) if total_items > 0 else 0.0

    evaluators = []
    total_tokens = 0
    items = data.get("items") or []
    for item in items:
        evaluator_results = item.get("evaluatorResults") or {}
        total_tokens += _extract_token_count(evaluator_results)
        for key, val in evaluator_results.items():
            name = key.split("-")[0].strip()
            evaluators.append({
                "evaluator_name": name,
                "score": val.get("score"),
                "is_passed": val.get("isPassed"),
                "reason": val.get("reason", ""),
            })

    redirect_url = data.get("redirectUrl", "")
    status = data.get("status", "")
    evaluation_status = data.get("evaluationStatus", "")

    return {
        "status": status,
        "evaluation_status": evaluation_status,
        "redirect_url": redirect_url,
        "summary": {
            "total_items": total_items,
            "passed_items": passed_items,
            "failed_items": failed_items,
            "duration_ms": duration_ms,
            "total_cost_usd": total_cost_usd,
            "average_latency_ms": average_latency_ms,
            "success_rate": success_rate,
            "total_tokens": total_tokens,
        },
        "evaluators": evaluators,
        "raw_response": netra_response,
    }
