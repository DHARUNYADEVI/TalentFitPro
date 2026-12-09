import re

NAME_STOP = {"resume", "curriculum", "vitae", "cv", "profile", "summary", "objective", "contact"}

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
PHONE = re.compile(r"(?<!\w)(?:\+?91[\s-]?)?[6-9]\d{9}(?!\d)|\+\d{1,3}[\s-]?\d[\d\s-]{7,}\d")
LINK = re.compile(r"https?://\S+|www\.\S+|(?:linkedin|github)\.com/\S+", re.I)
AADHAAR = re.compile(r"\b\d{4}\s\d{4}\s\d{4}\b")
PERSONAL_LINE = re.compile(
    r"^[ \t]*(?:date of birth|dob|d\.o\.b|father'?s? name|mother'?s? name|marital status|"
    r"gender|sex|nationality|religion|caste|address)\b.*$",
    re.I | re.M,
)
TITLES = re.compile(r"\b(?:Mr|Mrs|Ms|Miss|Shri|Smt)\.?\s+", re.I)
INSTITUTION = re.compile(
    r"\b(?:[A-Z][\w&.'-]*\s+){1,5}(?:College|University|Institute|Institution|School)\b"
    r"(?:\s+of\s+(?:[A-Z][\w&.'-]*\s*){1,4})?"
    r"|\b(?:IIT|NIT|IIIT|BITS|VIT|SRM|PSG|SSN|CEG|MIT)\b"
)
PRONOUN = re.compile(r"\b(he|she|his|her|hers|him|himself|herself)\b", re.I)
NEUTRAL = {
    "he": "they", "she": "they", "his": "their", "her": "their", "hers": "theirs",
    "him": "them", "himself": "themselves", "herself": "themselves",
}


def detect_name(text):
    """The first non-empty line is treated as the name if it looks like one."""
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        words = line.split()
        looks_like_name = (
            1 <= len(words) <= 5
            and not re.search(r"[\d@:/]", line)
            and all(re.fullmatch(r"[A-Za-z.'-]+", w) for w in words)
            and not any(w.lower().strip(".") in NAME_STOP for w in words)
        )
        return line if looks_like_name else None
    return None


def _neutral(m):
    w = m.group(0)
    r = NEUTRAL[w.lower()]
    return r.capitalize() if w[0].isupper() else r


def redact(text):
    report = {
        "emails": 0, "phones": 0, "links": 0, "id_numbers": 0,
        "personal_lines": 0, "institutions": 0, "names": 0, "pronouns": 0,
    }
    name = detect_name(text)
    t = text

    def sub(pattern, repl, key, s):
        s, n = pattern.subn(repl, s)
        report[key] += n
        return s

    t = sub(EMAIL, "[EMAIL]", "emails", t)
    t = sub(LINK, "[LINK]", "links", t)
    t = sub(AADHAAR, "[ID]", "id_numbers", t)
    t = sub(PHONE, "[PHONE]", "phones", t)
    t = sub(PERSONAL_LINE, "[REMOVED]", "personal_lines", t)
    t = sub(INSTITUTION, "[INSTITUTION]", "institutions", t)
    t = sub(TITLES, "", "names", t)

    if name:
        for tok in set(name.replace(".", " ").split()):
            if len(tok) >= 3:
                t, n = re.subn(rf"\b{re.escape(tok)}\b", "[NAME]", t, flags=re.I)
                report["names"] += n

    t, n = PRONOUN.subn(_neutral, t)
    report["pronouns"] += n
    return t, report