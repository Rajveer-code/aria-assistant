"""Launch the real ARIA backend with OS-trust-store TLS + OpenMP workaround,
so on-demand model downloads (BGE reranker, HHEM audit model, …) succeed in
this environment. Verification launcher — equivalent to `uvicorn api.main:app`."""
import os
os.environ.setdefault("KMP_DUPLICATE_LIB_OK", "TRUE")
try:
    import truststore
    truststore.inject_into_ssl()
except Exception:
    pass

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import uvicorn  # noqa: E402

if __name__ == "__main__":
    uvicorn.run("api.main:app", host="127.0.0.1", port=8000, log_level="info")
