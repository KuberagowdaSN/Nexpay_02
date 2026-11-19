from dataclasses import dataclass
from datetime import date, timedelta
from enum import Enum


class TxnType(str, Enum):
    P2P = "p2p"
    MERCHANT = "merchant"
    IMPS = "imps"
    ATM = "atm"


DEADLINE_DAYS = {
    TxnType.P2P: 1,
    TxnType.MERCHANT: 5,
    TxnType.IMPS: 1,
    TxnType.ATM: 5,
}
COMPENSATION_PER_DAY = 100  # rupees, per day beyond the deadline


@dataclass(frozen=True)
class Outcome:
    deadline: date
    days_late: int
    compensation_rupees: int
    is_overdue: bool


def evaluate(txn_type: TxnType, txn_date: date, check_date: date) -> Outcome:
    if check_date < txn_date:
        raise ValueError("check_date cannot be before txn_date")
    deadline = txn_date + timedelta(days=DEADLINE_DAYS[txn_type])
    days_late = max(0, (check_date - deadline).days)
    return Outcome(
        deadline=deadline,
        days_late=days_late,
        compensation_rupees=days_late * COMPENSATION_PER_DAY,
        is_overdue=days_late > 0,
    )
