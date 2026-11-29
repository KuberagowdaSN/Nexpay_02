import io
import re
from datetime import date
from typing import Optional

from pydantic import BaseModel, Field

TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


class ExtractionError(Exception):
    pass


class Extracted(BaseModel):
    amount: Optional[int] = Field(default=None, description="Rupees, whole number")
    reference_id: Optional[str] = None
    txn_date: Optional[str] = Field(default=None, description="YYYY-MM-DD")
    bank: Optional[str] = None
    app: Optional[str] = None
    txn_type: str = "unknown"
    status_text: Optional[str] = None
    confidence: float = Field(default=0.0, ge=0, le=1)
    notes: str = ""


MONTHS = {
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
}
APPS = ["PhonePe", "Google Pay", "Paytm", "BHIM", "Amazon Pay"]
BANKS = [
    "State Bank of India", "SBI", "HDFC", "ICICI", "Axis", "Kotak",
    "Canara", "Bank of Baroda", "PNB", "Union Bank", "Indian Bank",
]


def _to_int(text: str) -> Optional[int]:
    try:
        value = int(float(text.replace(",", "")))
    except ValueError:
        return None
    return value if value > 0 else None


def _find_amount(text: str) -> Optional[int]:
    # 1. Amount with a currency mark: Rs 500, ₹1,000, INR 500.00
    m = re.search(r"(?:Rs\.?|₹|INR)\s*([0-9][0-9,]*(?:\.\d{1,2})?)", text, re.IGNORECASE)
    if m and _to_int(m.group(1)):
        return _to_int(m.group(1))
    # 2. A line labelled "Amount" followed by a number
    m = re.search(r"amount\W{0,12}?([0-9][0-9,]*(?:\.\d{1,2})?)", text, re.IGNORECASE)
    if m and _to_int(m.group(1)):
        return _to_int(m.group(1))
    # 3. A payment line such as "Payment of 156.29 completed" or "156.29 sent to"
    m = re.search(r"(?:payment of|debited|sent to|paid)\W{0,6}([0-9][0-9,]*(?:\.\d{1,2})?)", text, re.IGNORECASE)
    if m and _to_int(m.group(1)):
        return _to_int(m.group(1))
    return None


def _find_ref(text: str) -> Optional[str]:
    # 1. A 12-digit number after a bank or UPI reference label
    m = re.search(
        r"(?:UTR|RRN|UPI\s*transaction\s*ID|UPI\s*txn\s*ID|UPI\s*Ref\w*|Ref\w*(?:\s*(?:No|ID|Number))?"
        r"|Reference\s*(?:No|ID|Number)?)[^0-9\n]{0,20}([0-9]{12})(?!\d)",
        text,
        re.IGNORECASE,
    )
    if m:
        return m.group(1)
    # 2. A standalone 12-digit number. Numbers inside a longer Transaction ID are skipped.
    m = re.search(r"(?<![0-9A-Za-z])([0-9]{12})(?!\d)", text)
    return m.group(1) if m else None


def _find_date(text: str) -> Optional[str]:
    m = re.search(r"\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b", text)
    if m:
        day, month, year = int(m.group(1)), int(m.group(2)), int(m.group(3))
    else:
        m = re.search(r"\b(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})\b", text)
        if not m or m.group(2).lower() not in MONTHS:
            return None
        day, month, year = int(m.group(1)), MONTHS[m.group(2).lower()], int(m.group(3))
    try:
        return date(year, month, day).isoformat()
    except ValueError:
        return None


def _find_name(text: str, names: list) -> Optional[str]:
    for name in names:
        if re.search(re.escape(name), text, re.IGNORECASE):
            return name
    return None


def _find_status(text: str) -> Optional[str]:
    m = re.search(r"[^.\n]*\b(failed|declined|not successful|unsuccessful)\b[^.\n]*", text, re.IGNORECASE)
    return m.group(0).strip() if m else None


def _find_type(text: str) -> str:
    if re.search(r"\bIMPS\b", text, re.IGNORECASE):
        return "imps"
    if re.search(r"\bATM\b", text, re.IGNORECASE):
        return "atm"
    if re.search(r"merchant|shop|store|zomato|swiggy|amazon", text, re.IGNORECASE):
        return "merchant"
    if re.search(r"\bUPI\b", text, re.IGNORECASE):
        return "p2p"
    return "unknown"


def _extract(text: str) -> Extracted:
    amount = _find_amount(text)
    reference_id = _find_ref(text)
    txn_date = _find_date(text)
    found = sum(value is not None for value in (amount, reference_id, txn_date))
    if found == 0:
        raise ExtractionError(
            "Could not find the amount, reference ID or date. Check the text, or fill in the form."
        )
    notes = "Read with rules. Check every field before using it."
    if reference_id is None:
        notes += " No 12-digit UTR or reference number was found. Type it from your bank SMS or app."
    return Extracted(
        amount=amount,
        reference_id=reference_id,
        txn_date=txn_date,
        bank=_find_name(text, BANKS),
        app=_find_name(text, APPS),
        txn_type=_find_type(text),
        status_text=_find_status(text),
        confidence=round(found / 3, 2),
        notes=notes,
    )


def extract_from_text(sms: str) -> Extracted:
    return _extract(sms)


def extract_from_image(image_bytes: bytes, media_type: str) -> Extracted:
    try:
        import pytesseract
        from PIL import Image, ImageOps
    except ImportError:
        raise ExtractionError(
            "Screenshot reading is not set up yet. Paste the SMS text, or fill in the form."
        )

    pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH

    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("L")
        # Bigger and black-and-white text is read much better by Tesseract
        image = image.resize((image.width * 2, image.height * 2))
        image = ImageOps.autocontrast(image)
        text = pytesseract.image_to_string(image)
    except pytesseract.TesseractNotFoundError:
        raise ExtractionError(
            "Tesseract is not installed on this laptop. Paste the SMS text, or fill in the form."
        )
    except Exception:
        raise ExtractionError("Could not read this image. Try a clearer screenshot, or paste the SMS text.")

    if not text.strip():
        raise ExtractionError("No text was found in the image. Try a clearer screenshot, or paste the SMS text.")
    return _extract(text)
