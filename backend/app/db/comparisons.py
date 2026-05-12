from app.db.supabase_client import get_supabase


def save_comparison(
    baseline_run_id: str,
    challenger_run_id: str,
    verdict: str,
    summary_text: str,
) -> dict:
    sb = get_supabase()
    result = sb.table("comparisons").insert({
        "baseline_run_id": baseline_run_id,
        "challenger_run_id": challenger_run_id,
        "verdict": verdict,
        "summary_text": summary_text,
    }).execute()
    return result.data[0]


def list_comparisons() -> list[dict]:
    sb = get_supabase()
    result = sb.table("comparisons").select("*").order("created_at", desc=True).execute()
    return result.data


def get_comparison(comparison_id: str) -> dict | None:
    sb = get_supabase()
    result = sb.table("comparisons").select("*").eq("id", comparison_id).execute()
    return result.data[0] if result.data else None
