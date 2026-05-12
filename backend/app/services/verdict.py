def compute_verdict(baseline_results: dict, challenger_results: dict) -> dict:
    """
    Compare baseline vs challenger on 3 metrics using actual values:
    - average_latency_ms (lower is better)
    - total_cost_usd (lower is better)
    - total_tokens (lower is better)

    Returns verdict + diffs + summary_text.
    """
    diffs = []
    score = 0

    b_lat = baseline_results.get("average_latency_ms") or 0
    c_lat = challenger_results.get("average_latency_ms") or 0
    diff_lat = _compute_lower_better(b_lat, c_lat, "Latency", "ms", "faster", "slower")
    score += diff_lat["score_delta"]
    diffs.append(diff_lat)

    b_cost = baseline_results.get("total_cost_usd") or 0
    c_cost = challenger_results.get("total_cost_usd") or 0
    diff_cost = _compute_lower_better(b_cost, c_cost, "Cost", "USD", "cheaper", "costlier")
    score += diff_cost["score_delta"]
    diffs.append(diff_cost)

    b_tok = baseline_results.get("total_tokens") or 0
    c_tok = challenger_results.get("total_tokens") or 0
    diff_tok = _compute_lower_better(b_tok, c_tok, "Token Usage", "tokens", "more efficient", "less efficient")
    score += diff_tok["score_delta"]
    diffs.append(diff_tok)

    if score > 0:
        verdict = "IMPROVED"
    elif score < 0:
        verdict = "REGRESSED"
    else:
        verdict = "MIXED"

    parts = []
    for d in diffs:
        if d["direction"] != "same":
            parts.append(f"{d['metric']}: {d['label']}")
    summary_text = f"Challenger is {verdict}. " + "; ".join(parts) if parts else verdict

    for d in diffs:
        d.pop("score_delta", None)

    return {
        "verdict": verdict,
        "diffs": diffs,
        "summary_text": summary_text,
    }


def _compute_lower_better(
    baseline: float, challenger: float, metric: str, unit: str,
    better_word: str, worse_word: str,
) -> dict:
    """Helper for metrics where lower is better."""
    if baseline > 0:
        delta_pct = ((baseline - challenger) / baseline) * 100
    else:
        delta_pct = 0

    if challenger < baseline:
        score_delta = 1
        direction = "better"
        label = f"{abs(delta_pct):.0f}% {better_word}"
    elif challenger > baseline:
        score_delta = -1
        direction = "worse"
        label = f"{abs(delta_pct):.0f}% {worse_word}"
    else:
        score_delta = 0
        direction = "same"
        label = "No change"

    return {
        "metric": metric,
        "unit": unit,
        "baseline_value": baseline,
        "challenger_value": challenger,
        "delta_percent": round(delta_pct, 2),
        "direction": direction,
        "label": label,
        "score_delta": score_delta,
    }
