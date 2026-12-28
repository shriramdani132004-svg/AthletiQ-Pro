"""Ordinary least-squares forecasting of aggregate registration counts."""
from math import sqrt, isfinite

def forecast(counts: list[int], horizon: int) -> dict:
    if not 4 <= len(counts) <= 120:
        raise ValueError("Provide 4–120 historical periods.")
    if isinstance(horizon, bool) or not isinstance(horizon, int) or not 1 <= horizon <= 14:
        raise ValueError("Horizon must be an integer of 1–14 periods.")
    if any(isinstance(v, bool) or not isinstance(v, int) or not 0 <= v <= 1_000_000 for v in counts):
        raise ValueError("Counts must be non-negative integers up to 1,000,000.")
    n = len(counts)
    x_mean = (n - 1) / 2
    y_mean = sum(counts) / n
    slope = sum((x - x_mean) * (y - y_mean) for x, y in enumerate(counts)) / sum((x - x_mean)**2 for x in range(n))
    intercept = y_mean - slope * x_mean
    fitted = [intercept + slope * x for x in range(n)]
    rmse = sqrt(sum((y - fitted[x])**2 for x, y in enumerate(counts)) / n)
    predictions = [max(0, round(intercept + slope * x)) for x in range(n, n + horizon)]
    assert all(isfinite(v) for v in predictions)
    return {"model": "ordinary least squares", "predictions": predictions,
            "slope": round(slope, 3), "rmse": round(rmse, 2),
            "periods": n, "horizon": horizon,
            "purpose": "Aggregate event workload planning only; not candidate evaluation."}
