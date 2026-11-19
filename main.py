from datetime import date

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.complaint import build_letter
from app.rules import TxnType, evaluate

app = FastAPI(title="RefundAgent")


class EvaluateIn(BaseModel):
    txn_type: TxnType
    txn_date: date
    check_date: date
    amount: int = Field(gt=0, description="Amount debited in rupees")


@app.post("/api/evaluate")
def evaluate_case(body: EvaluateIn):
    try:
        result = evaluate(body.txn_type, body.txn_date, body.check_date)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    return {
        "deadline": result.deadline.isoformat(),
        "days_late": result.days_late,
        "compensation_rupees": result.compensation_rupees,
        "is_overdue": result.is_overdue,
        "amount": body.amount,
    }


class LetterIn(BaseModel):
    txn_type: TxnType
    txn_date: date
    check_date: date
    amount: int = Field(gt=0)
    reference_id: str = Field(min_length=6, max_length=20)
    bank: str = Field(min_length=2, max_length=80)
    name: str = Field(min_length=2, max_length=80)
    mobile: str = Field(pattern=r"^[0-9]{10}$")


@app.post("/api/complaint")
def complaint(body: LetterIn):
    try:
        letter = build_letter(
            body.txn_type, body.txn_date, body.check_date, body.amount,
            body.reference_id, body.bank, body.name, body.mobile,
        )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    return {"letter": letter}


# Serve the frontend from the same server. Keep this line last.
app.mount("/", StaticFiles(directory="web", html=True), name="web")
