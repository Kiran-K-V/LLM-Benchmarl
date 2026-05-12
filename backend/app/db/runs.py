from app.db.supabase_client import get_supabase


def create_run(model_id: str, model_name: str) -> dict:
    sb = get_supabase()
    result = sb.table("benchmark_runs").insert({
        "model_id": model_id,
        "model_name": model_name,
        "status": "pending",
    }).execute()
    return result.data[0]


def update_run(run_id: str, updates: dict) -> dict:
    sb = get_supabase()
    result = sb.table("benchmark_runs").update(updates).eq("id", run_id).execute()
    return result.data[0] if result.data else {}


def get_run(run_id: str) -> dict | None:
    sb = get_supabase()
    result = sb.table("benchmark_runs").select("*").eq("id", run_id).execute()
    return result.data[0] if result.data else None


def list_runs(
    model_id: str | None = None,
    baseline_only: bool = False,
) -> list[dict]:
    sb = get_supabase()
    query = sb.table("benchmark_runs").select("*").order("created_at", desc=True)
    if model_id:
        query = query.eq("model_id", model_id)
    if baseline_only:
        query = query.eq("is_baseline", True)
    result = query.execute()
    return result.data


def set_baseline(run_id: str, is_baseline: bool, note: str | None = None) -> dict:
    sb = get_supabase()
    updates: dict = {"is_baseline": is_baseline}
    if note is not None:
        updates["baseline_note"] = note
    result = sb.table("benchmark_runs").update(updates).eq("id", run_id).execute()
    return result.data[0] if result.data else {}


def delete_baseline(run_id: str) -> dict:
    return set_baseline(run_id, False, None)
