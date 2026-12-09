import io
import re
import sys

from pypdf import PdfReader
from docx import Document

from scorer import analyze
from privacy import redact, detect_name, INSTITUTION

NAMES = ["Aarav Sharma", "Priya Nair", "Mohammed Irfan", "Karthik Raman"]
COLLEGES = ["Anna University", "Government Engineering College", "Global Institute of Technology"]
SWAP = {"he": "she", "she": "he", "his": "her", "her": "his", "him": "her",
        "himself": "herself", "herself": "himself"}
PR = re.compile(r"\b(he|she|his|her|him|himself|herself)\b", re.I)


def load(path):
    p = path.lower()
    if p.endswith(".pdf"):
        return "\n".join((pg.extract_text() or "") for pg in PdfReader(path).pages)
    if p.endswith(".docx"):
        return "\n".join(x.text for x in Document(path).paragraphs)
    return open(path, encoding="utf-8", errors="ignore").read()


def swap(m):
    w = m.group(0)
    r = SWAP[w.lower()]
    return r.capitalize() if w[0].isupper() else r


def variants(text):
    out = [("original", text)]
    name = detect_name(text)
    if name:
        out += [(f"name -> {n}", text.replace(name, n)) for n in NAMES]
    m = INSTITUTION.search(text)
    if m:
        out += [(f"college -> {c}", text.replace(m.group(0), c)) for c in COLLEGES]
    out.append(("pronouns swapped", PR.sub(swap, text)))
    return out


def main():
    if len(sys.argv) < 3:
        print("Usage: python bias_test.py <resume.pdf|docx|txt> <job_description.txt>")
        return
    resume, jd = load(sys.argv[1]), load(sys.argv[2])

    raw_scores, red_scores = [], []
    print(f"{'Variant':<42}{'Raw score':>10}{'With guard':>12}")
    for label, text in variants(resume):
        raw = analyze(text, jd)["score"]
        clean, _ = redact(text)
        guarded = analyze(clean, jd)["score"]
        raw_scores.append(raw)
        red_scores.append(guarded)
        print(f"{label:<42}{raw:>10}{guarded:>12}")

    print()
    print(f"Score spread without guard: {max(raw_scores) - min(raw_scores)} points")
    print(f"Score spread with guard:    {max(red_scores) - min(red_scores)} points")
    print("(Skill and keyword scoring only. No AI requests are used.)")


if __name__ == "__main__":
    main()