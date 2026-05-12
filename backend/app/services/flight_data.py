"""
Static flight database and pure tool functions for the flight search agent.

All data is deterministic — no external API calls — making evaluations reproducible.
"""

import json

FLIGHTS = [
    {
        "flight_number": "6E-2145",
        "airline": "IndiGo",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "05:30",
        "arrival_time": "08:20",
        "duration_minutes": 170,
        "price_inr": 4200,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A320neo",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "SG-8823",
        "airline": "SpiceJet",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "06:15",
        "arrival_time": "09:00",
        "duration_minutes": 165,
        "price_inr": 3800,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "B737-800",
        "window_available": False,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "AI-883",
        "airline": "Air India",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "07:45",
        "arrival_time": "10:30",
        "duration_minutes": 165,
        "price_inr": 6500,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A321",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "UK-841",
        "airline": "Vistara",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "08:00",
        "arrival_time": "10:45",
        "duration_minutes": 165,
        "price_inr": 7200,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A320neo",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "6E-5511",
        "airline": "IndiGo",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "09:30",
        "arrival_time": "14:10",
        "duration_minutes": 280,
        "price_inr": 3500,
        "stops": 1,
        "stop_cities": ["BOM"],
        "aircraft": "A320",
        "window_available": True,
        "middle_available": True,
        "aisle_available": False,
    },
    {
        "flight_number": "I5-1423",
        "airline": "AirAsia India",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "10:00",
        "arrival_time": "12:45",
        "duration_minutes": 165,
        "price_inr": 4500,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A320",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "SG-3307",
        "airline": "SpiceJet",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "11:30",
        "arrival_time": "16:45",
        "duration_minutes": 315,
        "price_inr": 3200,
        "stops": 1,
        "stop_cities": ["HYD"],
        "aircraft": "B737-800",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "UK-855",
        "airline": "Vistara",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "13:00",
        "arrival_time": "15:45",
        "duration_minutes": 165,
        "price_inr": 8900,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "B737-800",
        "window_available": True,
        "middle_available": False,
        "aisle_available": True,
    },
    {
        "flight_number": "AI-601",
        "airline": "Air India",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "14:30",
        "arrival_time": "17:15",
        "duration_minutes": 165,
        "price_inr": 5800,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A320neo",
        "window_available": False,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "6E-6789",
        "airline": "IndiGo",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "15:30",
        "arrival_time": "18:15",
        "duration_minutes": 165,
        "price_inr": 4800,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A321neo",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "G8-512",
        "airline": "GoFirst",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "06:45",
        "arrival_time": "09:30",
        "duration_minutes": 165,
        "price_inr": 3900,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A320",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "AI-2217",
        "airline": "Air India",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "18:00",
        "arrival_time": "20:45",
        "duration_minutes": 165,
        "price_inr": 5500,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A321",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "6E-9021",
        "airline": "IndiGo",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "21:00",
        "arrival_time": "23:45",
        "duration_minutes": 165,
        "price_inr": 4100,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "A320neo",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "UK-873",
        "airline": "Vistara",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "07:00",
        "arrival_time": "12:30",
        "duration_minutes": 330,
        "price_inr": 5100,
        "stops": 1,
        "stop_cities": ["BOM"],
        "aircraft": "A320neo",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
    {
        "flight_number": "SG-1105",
        "airline": "SpiceJet",
        "origin": "DEL",
        "destination": "GOI",
        "departure_time": "08:30",
        "arrival_time": "11:15",
        "duration_minutes": 165,
        "price_inr": 4400,
        "stops": 0,
        "stop_cities": [],
        "aircraft": "B737 MAX 8",
        "window_available": True,
        "middle_available": True,
        "aisle_available": True,
    },
]

CITY_CODE_MAP = {
    "delhi": "DEL", "new delhi": "DEL", "del": "DEL",
    "goa": "GOI", "panaji": "GOI", "goi": "GOI", "dabolim": "GOI",
    "mumbai": "BOM", "bombay": "BOM", "bom": "BOM",
    "hyderabad": "HYD", "hyd": "HYD",
    "bangalore": "BLR", "bengaluru": "BLR", "blr": "BLR",
}


def _resolve_city_code(city_name: str) -> str | None:
    return CITY_CODE_MAP.get(city_name.strip().lower())


def search_flights(origin: str, destination: str, date: str) -> str:
    """
    Search available flights between origin and destination.

    Args are IATA codes or city names; date is for display only since
    our static data is date-agnostic (all flights operate daily).
    Returns JSON string for LLM consumption.
    """
    origin_code = _resolve_city_code(origin) or origin.upper()
    dest_code = _resolve_city_code(destination) or destination.upper()

    matches = [
        f for f in FLIGHTS
        if f["origin"] == origin_code and f["destination"] == dest_code
    ]

    if not matches:
        return json.dumps({
            "status": "no_flights_found",
            "origin": origin_code,
            "destination": dest_code,
            "date": date,
            "flights": [],
        })

    display = []
    for f in matches:
        display.append({
            "flight_number": f["flight_number"],
            "airline": f["airline"],
            "departure": f["departure_time"],
            "arrival": f["arrival_time"],
            "duration_minutes": f["duration_minutes"],
            "price_inr": f["price_inr"],
            "stops": f["stops"],
            "stop_cities": f["stop_cities"],
            "aircraft": f["aircraft"],
            "window_seat_available": f["window_available"],
            "middle_seat_available": f["middle_available"],
            "aisle_seat_available": f["aisle_available"],
        })

    return json.dumps({
        "status": "found",
        "origin": origin_code,
        "destination": dest_code,
        "date": date,
        "total_results": len(display),
        "flights": display,
    })


def rank_flights(
    flights_json: str,
    budget_inr: int,
    preferred_time: str = "any",
    seat_preference: str = "any",
) -> str:
    """
    Rank and score flights based on user preferences.

    Scoring:
      - Within budget: +40 pts
      - Seat preference met: +20 pts
      - Time preference matched: +20 pts
      - Non-stop bonus: +10 pts
      - Cheapest-in-set bonus: +10 pts (proportional savings)
    """
    try:
        data = json.loads(flights_json) if isinstance(flights_json, str) else flights_json
    except (json.JSONDecodeError, TypeError):
        return json.dumps({"error": "Invalid flights data"})

    flights = data if isinstance(data, list) else data.get("flights", [])
    if not flights:
        return json.dumps({"ranked_flights": [], "note": "No flights to rank"})

    preferred_time = preferred_time.lower()
    seat_preference = seat_preference.lower()

    def _time_bucket(dep: str) -> str:
        try:
            hour = int(dep.split(":")[0])
        except (ValueError, IndexError):
            return "other"
        if hour < 6:
            return "early_morning"
        if hour < 12:
            return "morning"
        if hour < 17:
            return "afternoon"
        return "evening"

    time_aliases = {
        "morning": ["morning", "early_morning"],
        "early_morning": ["early_morning"],
        "afternoon": ["afternoon"],
        "evening": ["evening"],
        "night": ["evening"],
    }
    target_buckets = time_aliases.get(preferred_time, [])

    min_price = min(f["price_inr"] for f in flights)

    scored = []
    for f in flights:
        score = 0
        reasons = []

        if f["price_inr"] <= budget_inr:
            score += 40
            reasons.append(f"Within budget (₹{f['price_inr']:,} ≤ ₹{budget_inr:,})")
        else:
            reasons.append(f"Over budget by ₹{f['price_inr'] - budget_inr:,}")

        seat_key = f"{seat_preference}_seat_available" if seat_preference != "any" else None
        if seat_key and seat_key in f:
            if f[seat_key]:
                score += 20
                reasons.append(f"{seat_preference.title()} seat available")
            else:
                reasons.append(f"{seat_preference.title()} seat NOT available")
        elif seat_preference == "any":
            score += 20
            reasons.append("No seat preference — all options open")

        if target_buckets:
            if _time_bucket(f["departure"]) in target_buckets:
                score += 20
                reasons.append(f"Matches {preferred_time} preference ({f['departure']})")
            else:
                reasons.append(f"Outside {preferred_time} window ({f['departure']})")
        else:
            score += 10

        if f["stops"] == 0:
            score += 10
            reasons.append("Non-stop flight")
        else:
            reasons.append(f"{f['stops']}-stop via {', '.join(f.get('stop_cities', []))}")

        if f["price_inr"] == min_price:
            score += 10
            reasons.append("Lowest price in results")
        else:
            savings_pct = round((1 - min_price / f["price_inr"]) * 10, 1)
            if savings_pct > 0:
                reasons.append(f"₹{f['price_inr'] - min_price:,} more than cheapest")

        scored.append({
            **f,
            "value_score": score,
            "score_breakdown": reasons,
            "rank": 0,
        })

    scored.sort(key=lambda x: (-x["value_score"], x["price_inr"]))
    for i, s in enumerate(scored):
        s["rank"] = i + 1

    return json.dumps({
        "ranked_flights": scored,
        "criteria_used": {
            "budget_inr": budget_inr,
            "preferred_time": preferred_time,
            "seat_preference": seat_preference,
        },
        "total_ranked": len(scored),
    })
