import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

SKILLS = [
    "python", "java", "javascript", "typescript", "c++", "c#", "golang", "kotlin", "swift",
    "react", "angular", "vue", "next.js", "node", "express", "flask", "django", "fastapi",
    "spring boot", "html", "css", "tailwind", "bootstrap", "rest api", "graphql",
    "sql", "mysql", "postgresql", "mongodb", "redis", "firebase",
    "docker", "kubernetes", "aws", "azure", "gcp", "git", "github", "ci/cd", "linux",
    "machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn",
    "opencv", "nlp", "pandas", "numpy", "data structures", "algorithms", "dsa",
    "iot", "mqtt", "arduino", "raspberry pi", "embedded", "edge ai",
    "microservices", "oop", "system design", "agile", "jira", "power bi", "tableau",
    "cybersecurity", "blockchain", "selenium", "junit", "figma",
    "llm", "prompt engineering", "vector database", "huggingface", "mlops",
]


def extract_skills(text):
    t = text.lower()
    return {s for s in SKILLS if re.search(rf"(?<!\w){re.escape(s)}(?!\w)", t)}


def lexical_similarity(a, b):
    try:
        vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        m = vec.fit_transform([a, b])
        return min(1.0, float(cosine_similarity(m[0], m[1])[0][0]) * 3)
    except ValueError:
        return 0.0


def analyze(resume, jd, semantic=None):
    """semantic: a 0..1 score from embeddings, or None to use the keyword-only mode."""
    r_sk, j_sk = extract_skills(resume), extract_skills(jd)
    matched, missing = r_sk & j_sk, j_sk - r_sk
    lexical = lexical_similarity(resume, jd)
    coverage = len(matched) / len(j_sk) if j_sk else None

    if semantic is not None:
        base = semantic if coverage is None else 0.5 * coverage + 0.5 * semantic
    else:
        base = lexical if coverage is None else 0.7 * coverage + 0.3 * lexical

    pct = lambda v: None if v is None else round(v * 100)
    return {
        "score": max(0, min(100, round(base * 100))),
        "matched": sorted(matched),
        "missing": sorted(missing),
        "breakdown": {
            "skill_coverage": pct(coverage),
            "semantic_fit": pct(semantic),
            "lexical_similarity": pct(lexical),
        },
    }