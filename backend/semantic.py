import os
import re
import hashlib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from llm import embed

# Calibration constants. Tune them on your labelled resume-job pairs (good for the paper).
LOW = float(os.environ.get("SEM_LOW", "0.50"))        # similarity mapped to 0 credit
HIGH = float(os.environ.get("SEM_HIGH", "0.80"))      # similarity mapped to full credit
STRONG = float(os.environ.get("SEM_STRONG", "0.75"))  # label "strong"
PARTIAL = float(os.environ.get("SEM_PARTIAL", "0.62"))  # label "partial"

_cache = {}


def _units(text, min_len, max_len, limit):
    text = re.sub(r"[•●▪◦■►]", "\n", text)
    pieces = []
    for line in text.splitlines():
        line = re.sub(r"^\s*[-*]\s+", "", line).strip()
        if not line:
            continue
        if len(line) > max_len:
            pieces.extend(s.strip() for s in re.split(r"(?<=[.!?])\s+", line))
        else:
            pieces.append(line)

    seen, out = set(), []
    for p in pieces:
        p = re.sub(r"\s+", " ", p)
        if p.endswith(":") and len(p) < 40:
            continue  # section header
        if min_len <= len(p) <= max_len and p.lower() not in seen:
            seen.add(p.lower())
            out.append(p)
        if len(out) >= limit:
            break
    return out


def _level(sim, method):
    strong, partial = (STRONG, PARTIAL) if method == "embeddings" else (0.35, 0.15)
    return "strong" if sim >= strong else "partial" if sim >= partial else "gap"


def _credit(sim, method):
    if method == "embeddings":
        return min(1.0, max(0.0, (sim - LOW) / (HIGH - LOW)))
    return min(1.0, sim / 0.4)


def semantic_match(resume, jd):
    reqs = _units(jd, 15, 300, 24)
    units = _units(resume, 25, 300, 60)
    if not reqs or not units:
        return {"method": "none", "score": None, "evidence": [], "reason": "not enough text"}

    key = hashlib.sha1((resume + "||" + jd).encode("utf-8")).hexdigest()
    if key in _cache:
        return _cache[key]

    reason = None
    try:
        vecs = np.array(embed(reqs + units), dtype=float)
        vecs /= np.linalg.norm(vecs, axis=1, keepdims=True) + 1e-9
        sims = vecs[: len(reqs)] @ vecs[len(reqs):].T
        method = "embeddings"
    except Exception as e:
        msg = f"{e} {e.__cause__}"
        reason = "quota" if ("429" in msg or "RESOURCE_EXHAUSTED" in msg) else "unavailable"
        print("[SEMANTIC FALLBACK]", repr(e)[:200], flush=True)
        try:
            vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
            X = vec.fit_transform(reqs + units)
            sims = cosine_similarity(X[: len(reqs)], X[len(reqs):])
            method = "tfidf"
        except ValueError:
            return {"method": "none", "score": None, "evidence": [], "reason": reason}

    evidence, credits = [], []
    for i, req in enumerate(reqs):
        j = int(np.argmax(sims[i]))
        s = float(sims[i][j])
        level = _level(s, method)
        credits.append(_credit(s, method))
        evidence.append({
            "requirement": req,
            "evidence": units[j] if level != "gap" else None,
            "similarity": round(s * 100),
            "level": level,
        })

    result = {
        "method": method,
        "score": float(np.mean(credits)),
        "evidence": evidence,
        "reason": reason,
    }
    if method == "embeddings":  # only cache real results, so a quota error is retried later
        if len(_cache) >= 50:
            _cache.pop(next(iter(_cache)))
        _cache[key] = result
    return result