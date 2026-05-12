from app.db.supabase_client import get_supabase


def save_evaluator_results(run_id: str, evaluators: list[dict]) -> list[dict]:
    sb = get_supabase()
    rows = [
        {
            "run_id": run_id,
            "evaluator_name": e["evaluator_name"],
            "score": e.get("score"),
            "is_passed": e.get("is_passed"),
            "reason": e.get("reason", ""),
        }
        for e in evaluators
    ]
    if not rows:
        return []
    result = sb.table("evaluator_results").insert(rows).execute()
    return result.data


def get_evaluator_results(run_id: str) -> list[dict]:
    sb = get_supabase()
    result = sb.table("evaluator_results").select("*").eq("run_id", run_id).execute()
    return result.data
