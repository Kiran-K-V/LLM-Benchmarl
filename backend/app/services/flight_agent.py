"""
Multi-stage flight search agent with explicit pipeline stages.

No OpenAI function calling — each stage is a deterministic tool or an LLM call,
executed in a fixed sequence. The workflow graph (stages, I/O, timings) is captured
for frontend visualization.

Pipeline:
  Stage 1 (LLM)  — Parse user intent → structured params
  Stage 2 (Tool) — search_flights(origin, dest, date)
  Stage 3 (Tool) — rank_flights(flights, budget, prefs)
  Stage 4 (LLM)  — Generate final recommendation from ranked results

Netra sees: task(input) → output  (single-turn)
Netra auto-instrumentation captures each OpenAI call as a child span.
"""

import json
import time
import logging
from typing import Any

from openai import OpenAI
from netra.decorators import workflow, task

from app.config import get_settings
from app.services.flight_data import search_flights, rank_flights

logger = logging.getLogger(__name__)

_last_workflow_graph: dict | None = None


def get_last_workflow_graph() -> dict | None:
    return _last_workflow_graph


def _make_stage_entry(
    stage_num: int,
    name: str,
    stage_type: str,
    input_data: Any,
    output_data: Any,
    duration_ms: float,
    status: str = "completed",
) -> dict:
    return {
        "stage": stage_num,
        "name": name,
        "type": stage_type,
        "input_summary": _summarize(input_data, max_len=300),
        "output_summary": _summarize(output_data, max_len=500),
        "duration_ms": round(duration_ms, 1),
        "status": status,
    }


def _summarize(data: Any, max_len: int = 300) -> str:
    if isinstance(data, str):
        s = data
    else:
        try:
            s = json.dumps(data, ensure_ascii=False)
        except (TypeError, ValueError):
            s = str(data)
    return s[:max_len] + ("..." if len(s) > max_len else "")


PARSE_SYSTEM_PROMPT = """\
You are a travel request parser. Extract structured travel parameters from the user's message.

Return ONLY a valid JSON object with these fields (no markdown, no extra text):
{
  "origin": "<city name>",
  "destination": "<city name>",
  "date": "<YYYY-MM-DD>",
  "budget_inr": <integer>,
  "preferred_time": "<morning|afternoon|evening|any>",
  "seat_preference": "<window|middle|aisle|any>"
}

If a field is not mentioned, use reasonable defaults:
- preferred_time: "any"
- seat_preference: "any"
- budget_inr: 10000\
"""

RECOMMEND_SYSTEM_PROMPT = """\
You are a flight recommendation assistant. Given the user's original request and \
ranked flight data, produce a clear, well-structured recommendation.

Include:
1. Your TOP pick with full details (flight number, airline, departure/arrival, \
   price, seat availability) and why it's the best value.
2. 2-3 runner-up alternatives with brief notes on trade-offs.
3. A short summary of trade-offs the user should consider.

Be concise but thorough. Use ₹ for prices. Format nicely with bullet points.\
"""


@task(name="parse-user-intent")
def _parse_intent(client: OpenAI, model_id: str, user_input: str) -> dict:
    """Stage 1: LLM call to extract structured travel params."""
    response = client.chat.completions.create(
        model=model_id,
        messages=[
            {"role": "system", "content": PARSE_SYSTEM_PROMPT},
            {"role": "user", "content": user_input},
        ]
    )
    raw = response.choices[0].message.content or "{}"
    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
    return json.loads(raw)


@task(name="search-flights")
def _search(params: dict) -> str:
    """Stage 2: Tool call to search static flight database."""
    return search_flights(
        origin=params.get("origin", ""),
        destination=params.get("destination", ""),
        date=params.get("date", ""),
    )


@task(name="rank-flights")
def _rank(search_result: str, params: dict) -> str:
    """Stage 3: Tool call to rank and score flights."""
    return rank_flights(
        flights_json=search_result,
        budget_inr=params.get("budget_inr", 10000),
        preferred_time=params.get("preferred_time", "any"),
        seat_preference=params.get("seat_preference", "any"),
    )


@task(name="generate-recommendation")
def _recommend(client: OpenAI, model_id: str, user_input: str, ranked_json: str) -> str:
    """Stage 4: LLM call to produce final human-readable recommendation."""
    response = client.chat.completions.create(
        model=model_id,
        messages=[
            {"role": "system", "content": RECOMMEND_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Original request:\n{user_input}\n\n"
                    f"Ranked flight data:\n{ranked_json}"
                ),
            },
        ],
    )
    return response.choices[0].message.content or ""


@workflow(name="flight-search-agent")
def run_flight_agent(input_text: str, model_id: str) -> str:
    """
    Execute the 4-stage flight search pipeline.
    Captures a workflow graph for visualization.
    Returns the final recommendation text.
    """
    global _last_workflow_graph

    settings = get_settings()
    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    stages: list[dict] = []
    pipeline_start = time.time()

    # --- Stage 1: Parse Intent (LLM) ---
    t0 = time.time()
    try:
        params = _parse_intent(client, model_id, input_text)
        stages.append(_make_stage_entry(
            1, "Parse User Intent", "llm",
            input_text, params,
            (time.time() - t0) * 1000,
        ))
    except Exception as exc:
        stages.append(_make_stage_entry(
            1, "Parse User Intent", "llm",
            input_text, str(exc),
            (time.time() - t0) * 1000, status="failed",
        ))
        params = {
            "origin": "Delhi", "destination": "Goa",
            "date": "2025-06-15", "budget_inr": 15000,
            "preferred_time": "morning", "seat_preference": "window",
        }

    # --- Stage 2: Search Flights (Tool) ---
    t0 = time.time()
    search_result = _search(params)
    stages.append(_make_stage_entry(
        2, "Search Flights", "tool",
        params, json.loads(search_result),
        (time.time() - t0) * 1000,
    ))

    # --- Stage 3: Rank Flights (Tool) ---
    t0 = time.time()
    ranked_result = _rank(search_result, params)
    stages.append(_make_stage_entry(
        3, "Rank Flights", "tool",
        {"search_results": "...", **{k: v for k, v in params.items() if k != "origin" and k != "destination" and k != "date"}},
        json.loads(ranked_result),
        (time.time() - t0) * 1000,
    ))

    # --- Stage 4: Generate Recommendation (LLM) ---
    t0 = time.time()
    recommendation = _recommend(client, model_id, input_text, ranked_result)
    stages.append(_make_stage_entry(
        4, "Generate Recommendation", "llm",
        "ranked flights + user request",
        recommendation,
        (time.time() - t0) * 1000,
    ))

    total_ms = (time.time() - pipeline_start) * 1000

    _last_workflow_graph = {
        "pipeline": "flight-search-agent",
        "model_id": model_id,
        "total_duration_ms": round(total_ms, 1),
        "stages": stages,
    }

    return recommendation


def make_flight_agent_task(model_id: str):
    """Return a task(input) -> output callable for Netra's run_test_suite."""
    def _task(input_text):
        return run_flight_agent(str(input_text), model_id)
    return _task
