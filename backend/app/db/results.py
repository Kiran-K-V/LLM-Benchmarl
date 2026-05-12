from app.db.supabase_client import get_supabase


def save_results(run_id: str, summary: dict, raw_response: dict) -> dict:
    sb = get_supabase()
    result = sb.table("netra_results").insert({
        "run_id": run_id,
        "total_items": summary.get("total_items"),
        "passed_items": summary.get("passed_items"),
        "failed_items": summary.get("failed_items"),
        "duration_ms": summary.get("duration_ms"),
        "total_cost_usd": summary.get("total_cost_usd"),
        "average_latency_ms": summary.get("average_latency_ms"),
        "success_rate": summary.get("success_rate"),
        "total_tokens": summary.get("total_tokens", 0),
        "raw_response": raw_response,
    }).execute()
    return result.data[0]


def get_results(run_id: str) -> dict | None:
    sb = get_supabase()
    result = sb.table("netra_results").select("*").eq("run_id", run_id).execute()
    return result.data[0] if result.data else None
