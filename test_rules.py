from datetime import date

import pytest

from app.rules import TxnType, evaluate


@pytest.mark.parametrize(
    "txn_type, txn, check, deadline, late, comp",
    [
        # On the deadline day itself: not late yet
        (TxnType.P2P, date(2026, 10, 1), date(2026, 10, 2), date(2026, 10, 2), 0, 0),
        # First day after the deadline
        (TxnType.P2P, date(2026, 10, 1), date(2026, 10, 3), date(2026, 10, 2), 1, 100),
        # Several days late
        (TxnType.P2P, date(2026, 10, 1), date(2026, 10, 6), date(2026, 10, 2), 4, 400),
        (TxnType.MERCHANT, date(2026, 10, 1), date(2026, 10, 6), date(2026, 10, 6), 0, 0),
        (TxnType.MERCHANT, date(2026, 10, 1), date(2026, 10, 7), date(2026, 10, 6), 1, 100),
        (TxnType.IMPS, date(2026, 10, 1), date(2026, 10, 2), date(2026, 10, 2), 0, 0),
        (TxnType.IMPS, date(2026, 10, 1), date(2026, 10, 3), date(2026, 10, 2), 1, 100),
        (TxnType.ATM, date(2026, 10, 1), date(2026, 10, 6), date(2026, 10, 6), 0, 0),
    ],
)
def test_deadline_and_compensation(txn_type, txn, check, deadline, late, comp):
    result = evaluate(txn_type, txn, check)
    assert result.deadline == deadline
    assert result.days_late == late
    assert result.compensation_rupees == comp
    assert result.is_overdue == (late > 0)


def test_check_date_before_transaction_is_rejected():
    with pytest.raises(ValueError):
        evaluate(TxnType.P2P, date(2026, 10, 5), date(2026, 10, 4))
