from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class EvaluateRequest(BaseModel):
    model_id: str
    model_name: str
    workflow_type: Optional[str] = None


class RunPatchRequest(BaseModel):
    is_baseline: Optional[bool] = None
    baseline_note: Optional[str] = None


class ComparisonRequest(BaseModel):
    baseline_run_id: str
    challenger_run_id: str


class EvaluatorResultOut(BaseModel):
    id: str
    evaluator_name: str
    score: Optional[bool] = None
    is_passed: Optional[bool] = None
    reason: Optional[str] = None


class NetraResultOut(BaseModel):
    id: str
    run_id: str
    total_items: Optional[int] = None
    passed_items: Optional[int] = None
    failed_items: Optional[int] = None
    duration_ms: Optional[int] = None
    total_cost_usd: Optional[float] = None
    average_latency_ms: Optional[float] = None
    success_rate: Optional[float] = None
    total_tokens: Optional[int] = None


class BenchmarkRunOut(BaseModel):
    id: str
    model_id: str
    model_name: str
    netra_run_id: Optional[str] = None
    netra_redirect_url: Optional[str] = None
    is_baseline: bool = False
    baseline_note: Optional[str] = None
    status: str
    created_at: str
    results: Optional[NetraResultOut] = None
    evaluator_results: Optional[list[EvaluatorResultOut]] = None


class MetricDiff(BaseModel):
    metric: str
    unit: Optional[str] = None
    baseline_value: Optional[float] = None
    challenger_value: Optional[float] = None
    delta_percent: Optional[float] = None
    direction: str  # "better", "worse", "same"
    label: str  # e.g. "26% faster"


class ComparisonOut(BaseModel):
    id: str
    baseline_run_id: str
    challenger_run_id: str
    verdict: str
    summary_text: Optional[str] = None
    created_at: str
    baseline_run: Optional[BenchmarkRunOut] = None
    challenger_run: Optional[BenchmarkRunOut] = None
    diffs: Optional[list[MetricDiff]] = None


class OpenAIModel(BaseModel):
    id: str
    created: int
    owned_by: str
