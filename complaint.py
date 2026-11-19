from datetime import date

from app.rules import COMPENSATION_PER_DAY, TxnType, evaluate

LABELS = {
    TxnType.P2P: "UPI payment to a person",
    TxnType.MERCHANT: "UPI payment to a merchant",
    TxnType.IMPS: "IMPS transfer",
    TxnType.ATM: "ATM cash not dispensed",
}


def _fmt(d: date) -> str:
    return d.strftime("%d %b %Y")


def build_letter(
    txn_type: TxnType,
    txn_date: date,
    check_date: date,
    amount: int,
    reference_id: str,
    bank: str,
    name: str,
    mobile: str,
) -> str:
    o = evaluate(txn_type, txn_date, check_date)
    label = LABELS[txn_type]
    return f"""Subject: Complaint about a failed payment and delayed reversal ({label})

To,
The Nodal Officer / Customer Care
{bank}

Transaction reference ID: {reference_id}
Amount debited: Rs {amount}
Transaction type: {label}

Timeline
- Transaction date: {_fmt(txn_date)}
- RBI reversal deadline: {_fmt(o.deadline)}
- Status checked on: {_fmt(check_date)}
- Days past deadline: {o.days_late}

The payment failed, but the amount was debited from my account and has not been reversed.

I request you to:
1. Reverse the debited amount of Rs {amount} immediately.
2. Pay compensation of Rs {o.compensation_rupees} for the delay, at Rs {COMPENSATION_PER_DAY} per day beyond the deadline, as per RBI circular DPSS.CO.PD No.629/02.01.014/2019-20.
3. Send me the complaint reference number.

Name: {name}
Mobile: {mobile}
"""
