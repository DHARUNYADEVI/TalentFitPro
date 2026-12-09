from dotenv import load_dotenv
load_dotenv()

import os
import re
import json
import time
from google import genai
from google.genai import types

MODELS = [
    m.strip()
    for m in os.environ.get("GEMINI_MODELS", "gemini-3.1-flash-lite").split(",")
    if m.strip()
]
EMBED_MODELS = [
    m.strip()
    for m in os.environ.get("GEMINI_EMBED_MODELS", "gemini-embedding-001,gemini-embedding-2").split(",")
    if m.strip()
]
TIMEOUT_MS = int(os.environ.get("GEMINI_TIMEOUT_MS", "30000"))
_client = None
_last_good = None


def _get_client():
    global _client
    if _client is None:
        key = os.environ.get("GEMINI_API_KEY")
        if not key:
            raise RuntimeError("GEMINI_API_KEY is not set")
        _client = genai.Client(
            api_key=key,
            http_options=types.HttpOptions(timeout=TIMEOUT_MS),
        )
    return _client


def ask_json(prompt, temperature=None):
    global _last_good
    kwargs = {"response_mime_type": "application/json"}
    if temperature is not None:
        kwargs["temperature"] = temperature
    config = types.GenerateContentConfig(**kwargs)

    order = list(MODELS)
    if _last_good in order:
        order.remove(_last_good)
        order.insert(0, _last_good)

    last_error = None
    for model in order:
        try:
            resp = _get_client().models.generate_content(
                model=model, contents=prompt, config=config
            )
            text = resp.text.strip()
            text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text).strip()
            data = json.loads(text)
            _last_good = model
            return data
        except Exception as e:
            print(f"[AI ERROR] model={model}: {repr(e)[:200]}", flush=True)
            last_error = e
            time.sleep(0.5)

    raise RuntimeError("All AI models are busy or out of quota right now.") from last_error


def embed(texts):
    """Returns one embedding vector per text, using the first embedding model that works."""
    last_error = None
    for model in EMBED_MODELS:
        try:
            vectors = []
            for i in range(0, len(texts), 90):
                resp = _get_client().models.embed_content(
                    model=model,
                    contents=texts[i:i + 90],
                    config=types.EmbedContentConfig(task_type="SEMANTIC_SIMILARITY"),
                )
                vectors.extend(list(e.values) for e in resp.embeddings)
            return vectors
        except Exception as e:
            print(f"[EMBED ERROR] model={model}: {repr(e)[:200]}", flush=True)
            last_error = e
    raise RuntimeError("Embedding service unavailable") from last_error