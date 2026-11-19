from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

LETTER_BODY = {
    "txn_type": "p2p",
    "txn_date": "2026-10-28",
    "check_date": "2026-10-30",
    "amount": 500,
    "reference_id": "429107345607",
    "bank": "Demo Bank via PhonePe",
    "name": "Test User",
    "mobile": "9876543210",
}


def test_evaluate_returns_compensation():
    r = client.post("/api/evaluate", json={
        "txn_type": "p2p", "txn_date": "2026-10-28",
        "check_date": "2026-10-30", "amount": 500,
    })
    assert r.status_code == 200
    data = r.json()
    assert data["days_late"] == 1
    assert data["compensation_rupees"] == 100
    assert data["is_overdue"] is True


def test_complaint_contains_timeline_and_compensation():
    r = client.post("/api/complaint", json=LETTER_BODY)
    assert r.status_code == 200
    letter = r.json()["letter"]
    assert "429107345607" in letter
    assert "RBI reversal deadline: 29 Oct 2026" in letter
    assert "Days past deadline: 1" in letter
    assert "Rs 100" in letter


def test_complaint_rejects_bad_mobile():
    body = dict(LETTER_BODY, mobile="12345")
    r = client.post("/api/complaint", json=body)
    assert r.status_code == 422


def test_complaint_rejects_check_before_payment():
    body = dict(LETTER_BODY, check_date="2026-10-01")
    r = client.post("/api/complaint", json=body)
    assert r.status_code == 422
