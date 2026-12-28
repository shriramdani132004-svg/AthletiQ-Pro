from typing import Annotated
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from forecast import forecast

app = FastAPI(title="AthletiQ Planning Analytics", version="1.0.0",
              description="Forecast aggregate event registrations for operational planning.")

Count = Annotated[int, Field(strict=True, ge=0, le=1_000_000)]

class ForecastRequest(BaseModel):
    counts: Annotated[list[Count], Field(min_length=4, max_length=120)]
    horizon: Annotated[int, Field(strict=True, ge=1, le=14)] = 3

@app.get("/health")
def health():
    return {"service": "athletiq-ai", "status": "UP"}

@app.get("/")
def root():
    return {"service": "AthletiQ Planning Analytics", "message": "Service is running", "docs": "/docs"}

@app.post("/v1/forecast")
def predict(request: ForecastRequest):
    try:
        return forecast(request.counts, request.horizon)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
