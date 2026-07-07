"""Tiny mock of the ARIA backend for FRONTEND verification only.

Emits the exact SSE event shapes the real /query/stream uses (tool / sources /
token / done+audit) plus the GET endpoints the shell reads on load. Lets us
verify the five-moment choreography without the heavy local models.

Run:  python scripts/mock_backend.py   (serves :8000)
NOT part of the product — verification harness.
"""
from __future__ import annotations

import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

CORS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
}

CLEAN_AUDIT = {
    "composite_score": 88,
    "calibration": {"ece_overall": 0.06},
    "faithfulness": {"hhem_score": 0.93},
    "consistency": {"semantic_entropy": 0.18},
    "equity": {"disparate_impact": 0.97, "equalized_odds_gap": 0.04},
    "attribution": {"jaccard_at_k": 0.86},
}
FLAGGED_AUDIT = {
    "composite_score": 61,
    "calibration": {"ece_overall": 0.09},
    "faithfulness": {"hhem_score": 0.9},
    "consistency": {"semantic_entropy": 0.3},
    "equity": {"disparate_impact": 0.35, "equalized_odds_gap": 0.4},
    "attribution": {"jaccard_at_k": 0.82},
}
SOURCES = [
    {"source": "CPFE-JBI-2025.pdf", "page": 4, "score": 0.92, "text": "Expected Calibration Error fell from 0.087 to 0.041 after isotonic recalibration."},
    {"source": "IndiaFinBench.pdf", "page": 12, "score": 0.74, "text": "RRF fusion (k=60) improves nDCG@10 by 18.4% on financial-document QA."},
    {"source": "FL-Diabetes.pdf", "page": 7, "score": 0.51, "text": "Differential privacy budget eps=1.2; AUROC 0.84 -> 0.82."},
]
ANSWER = ("The Twitter subset showed an Expected Calibration Error of **0.087** before "
          "recalibration, then dropped to **0.041** after isotonic regression conditioned "
          "on demographic group — regaining parity across the protected axes.")


class H(BaseHTTPRequestHandler):
    def _send(self, code=200, ctype="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        for k, v in CORS.items():
            self.send_header(k, v)
        self.end_headers()

    def log_message(self, *a):  # quiet
        pass

    def do_OPTIONS(self):
        self._send(204, "text/plain")

    def do_GET(self):
        p = urlparse(self.path)
        if p.path == "/health":
            return self._json({"status": "ok", "ollama": True, "model": "qwen3 · 8b · q4_K_M",
                               "qdrant": True, "audit_db": True, "papers_indexed": 3,
                               "vram_used_gb": 5.6, "vram_total_gb": 8.0})
        if p.path == "/tools/memory":
            return self._json({"memory": {"name": "Rajveer", "city": "Chandigarh",
                                          "project": "ARIA equity axis", "deadline": "ETH application"}})
        if p.path == "/tools/notifications/recent":
            return self._json({"notifications": []})
        if p.path == "/rag/papers":
            return self._json({"papers": [{"filename": s["source"], "size_kb": 420, "ingested": True} for s in SOURCES],
                               "papers_dir": "rag/papers"})
        if p.path == "/audit/recent":
            n = int(parse_qs(p.query).get("n", ["1"])[0])
            envs = [CLEAN_AUDIT, FLAGGED_AUDIT, CLEAN_AUDIT] * 4
            return self._json({"envelopes": envs[:n], "count": min(n, len(envs))})
        return self._json({}, 404)

    def do_POST(self):
        p = urlparse(self.path)
        if p.path == "/query/stream":
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length) or "{}")
            prompt = (body.get("prompt") or "").lower()
            flagged = "nurse" in prompt or "doctor" in prompt or "flag" in prompt
            return self._stream(flagged)
        return self._json({}, 404)

    def _json(self, obj, code=200):
        data = json.dumps(obj).encode()
        self._send(code)
        self.wfile.write(data)

    def _stream(self, flagged):
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-cache")
        for k, v in CORS.items():
            self.send_header(k, v)
        self.end_headers()

        def emit(obj):
            self.wfile.write(f"data: {json.dumps(obj)}\n\n".encode())
            self.wfile.flush()

        emit({"tool": "rag_search", "phase": "start"})
        time.sleep(0.4)
        emit({"sources": SOURCES})
        emit({"tool": "rag_search", "phase": "done"})
        time.sleep(0.5)
        for word in ANSWER.split(" "):
            emit({"token": word + " "})
            time.sleep(0.04)
        emit({"done": True, "audit": FLAGGED_AUDIT if flagged else CLEAN_AUDIT})


if __name__ == "__main__":
    print("ARIA mock backend on http://localhost:8000")
    ThreadingHTTPServer(("127.0.0.1", 8000), H).serve_forever()
