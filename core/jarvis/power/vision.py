"""Screenshot + LLaVA vision query via Ollama.

`region`: optional [left, top, width, height]. If omitted, full primary monitor.
LLaVA model name from settings.llava_model.
"""

from __future__ import annotations

import base64
import io
import logging
from typing import Any

import httpx

from config.settings import settings
from core.jarvis.registry import ARIATool, register

log = logging.getLogger(__name__)


def _capture_png(region: list[int] | None = None) -> bytes:
    try:
        import mss  # noqa: PLC0415
        from PIL import Image  # noqa: PLC0415
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError(f"mss/Pillow not installed: {exc}")

    with mss.mss() as sct:
        if region and len(region) == 4:
            left, top, width, height = region
            monitor = {"left": int(left), "top": int(top), "width": int(width), "height": int(height)}
        else:
            monitor = sct.monitors[1]   # primary
        raw = sct.grab(monitor)
        img = Image.frombytes("RGB", raw.size, raw.bgra, "raw", "BGRX")
        buf = io.BytesIO()
        img.save(buf, format="PNG", optimize=True)
        return buf.getvalue()


def _vram_free_gb() -> float | None:
    """Return free VRAM in GB, or None if pynvml unavailable."""
    try:
        import pynvml  # noqa: PLC0415
        pynvml.nvmlInit()
        h = pynvml.nvmlDeviceGetHandleByIndex(0)
        info = pynvml.nvmlDeviceGetMemoryInfo(h)
        return info.free / 1_073_741_824
    except Exception:  # noqa: BLE001
        return None


async def capture_and_query(region: list[int] | None = None,
                            query: str | None = None) -> dict[str, Any]:
    """Take a screenshot, send it to LLaVA via Ollama, return its description.

    VRAM note: llava:7b Q4 requires ~4.3 GB on top of whatever Ollama already
    has resident (Qwen3 = ~5.6 GB). RTX 4060 has 8 GB total. Ollama auto-swaps
    models, so the risk is an in-process aux model (BGE-M3/HHEM) plus both
    Ollama models being hot simultaneously. We check free headroom and abort
    early if < 1.5 GB to give Ollama room to swap safely.
    """
    free = _vram_free_gb()
    if free is not None and free < 1.5:
        return {
            "ok": False,
            "error": (
                f"Insufficient VRAM: {free:.1f} GB free. "
                "Wait for the current model operation to complete before taking a screenshot."
            ),
        }

    try:
        png = _capture_png(region)
    except Exception as exc:  # noqa: BLE001
        return {"ok": False, "error": str(exc)}

    prompt = query or "Describe in detail what is shown on this screen."
    return await _query_llava(png, prompt)


async def analyze_image(image_bytes: bytes,
                        query: str | None = None) -> dict[str, Any]:
    """Send an uploaded image (any format Ollama accepts) to LLaVA and return its
    answer. Same VRAM guard + audit instrumentation as the screenshot path."""
    free = _vram_free_gb()
    if free is not None and free < 1.5:
        return {"ok": False,
                "error": f"Insufficient VRAM: {free:.1f} GB free. Try again shortly."}
    if not image_bytes:
        return {"ok": False, "error": "Empty image."}
    prompt = query or "Describe this image in detail."
    return await _query_llava(image_bytes, prompt)


async def _query_llava(image_bytes: bytes, prompt: str) -> dict[str, Any]:
    """POST an image + prompt to Ollama's LLaVA and return a structured result
    (answer + a text-proxy audit envelope). Shared by the screenshot + upload paths."""
    body = {
        "model": settings.llava_model,
        "prompt": prompt,
        "images": [base64.b64encode(image_bytes).decode()],
        "stream": False,
    }
    try:
        async with httpx.AsyncClient(timeout=90.0) as client:
            r = await client.post(f"{settings.ollama_url}/api/generate", json=body)
            r.raise_for_status()
            data = r.json()
    except Exception as exc:  # noqa: BLE001
        log.warning("Ollama LLaVA call failed: %s", exc)
        return {"ok": False, "error": str(exc),
                "hint": f"Run `ollama pull {settings.llava_model}` first."}

    answer = data.get("response", "").strip()

    # Audit-instrument the call (text-only proxy: prompt + answer, no context)
    envelope = None
    try:
        from api.main import _get_llm, _audit  # noqa: PLC0415
        llm = _get_llm()
        envelope = _audit(prompt, answer, settings.llava_model,
                          lambda p: llm.generate(p).text)
    except Exception as exc:  # noqa: BLE001
        log.debug("Vision audit skipped: %s", exc)

    return {
        "ok": True,
        "model": settings.llava_model,
        "answer": answer,
        "image_size_bytes": len(image_bytes),
        "audit_envelope": envelope,
    }


register(ARIATool(
    name="screenshot_vision",
    category="power",
    description=("Take a screenshot of the user's screen and ask LLaVA about it. "
                 "Optional `query` defaults to 'describe this screen'."),
    handler=capture_and_query,
    schema={"type": "object",
            "properties": {"region": {"type": "array", "items": {"type": "integer"}},
                           "query": {"type": "string"}}},
    requires_audit=True,
    voice_phrases=("ARIA, what's on my screen", "ARIA, describe this window"),
))
