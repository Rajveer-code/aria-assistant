"""One-shot real ingest for verification: BGE-M3 dense+sparse → Qdrant.
Skips phi4 blurbs for speed; retrieval is still fully real."""
import os
os.environ.setdefault("KMP_DUPLICATE_LIB_OK", "TRUE")
# Use the OS trust store (Windows cert store has the issuer HF's cert chains to;
# Python's bundled certifi does not, hence CERTIFICATE_VERIFY_FAILED).
try:
    import truststore
    truststore.inject_into_ssl()
except Exception:
    pass
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from rag.ingest import ingest_pdf  # noqa: E402

papers = sorted(Path("rag/papers").glob("*.pdf"))
print(f"[ingest] {len(papers)} PDFs", flush=True)
total = 0
for p in papers:
    print(f"[ingest] -> {p.name}", flush=True)
    n = ingest_pdf(str(p), copilot_fn=None)
    print(f"[ingest] {p.name}: {n} chunks", flush=True)
    total += n
print(f"[ingest] DONE total={total}", flush=True)
