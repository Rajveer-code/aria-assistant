"""ARIA wake daemon — double-clap → voice confirm → launch full stack.

Intended to run as a lightweight background process at Windows login
(registered by setup_wake_task.py). Zero GPU usage; CPU-only.

Detection flow
--------------
1. sounddevice audio loop → ClapDetector (existing class, unchanged)
2. Double-clap detected → stream closes, beep plays
3. 10-second voice window: openWakeWord listens for the configured wake phrase
4. Phrase heard → launch backend (api/main.py) + frontend (npm run dev)
5. Poll socket until port 8000 then first live Vite port accepts connections
6. Open http://localhost:<vite_port> in the default browser
7. 60-second cool-down, then resume from step 1

If openWakeWord is absent or fails to load, voice confirmation is skipped
and a double-clap alone is sufficient (logged as a warning so you notice).
"""

from __future__ import annotations

import logging
import math
import os
import socket
import struct
import subprocess
import sys
import threading
import time
import wave
import webbrowser
from pathlib import Path

# ---------------------------------------------------------------------------
# Path bootstrap — must come before any ARIA-internal import
# ---------------------------------------------------------------------------

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

# ---------------------------------------------------------------------------
# Logging — write to data/wake_daemon.log + stdout
# ---------------------------------------------------------------------------

_LOG_DIR = ROOT / "data"
_LOG_DIR.mkdir(parents=True, exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s — %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(_LOG_DIR / "wake_daemon.log", mode="a", encoding="utf-8"),
    ],
)
log = logging.getLogger("aria.wake_daemon")

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

BEEP_PATH       = ROOT / "sounds" / "beep.wav"
BACKEND_HOST    = "localhost"
BACKEND_PORT    = 8000
FRONTEND_HOST   = "localhost"
# Vite tries these ports in order when the preferred one is taken.
FRONTEND_PORTS  = [5173, 3001, 3000, 5174]
VOICE_TIMEOUT   = 10.0   # seconds to listen for phrase after clap
COOLDOWN_S      = 60     # seconds before re-arming after a successful launch
PORT_WAIT_S     = 45     # max seconds to poll each port before giving up
CLAP_COOLDOWN_S = 5.0    # min seconds between consecutive clap events


# ---------------------------------------------------------------------------
# Beep generation — runs once on first launch
# ---------------------------------------------------------------------------

def _ensure_beep() -> None:
    """Write a 250 ms 880 Hz sine-wave WAV to BEEP_PATH if absent."""
    if BEEP_PATH.exists():
        return
    BEEP_PATH.parent.mkdir(parents=True, exist_ok=True)
    freq, dur, vol, rate = 880, 0.25, 0.6, 44_100
    n = int(rate * dur)
    with wave.open(str(BEEP_PATH), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(rate)
        for i in range(n):
            t = i / rate
            # 10 ms linear fade-in/out to avoid clicks
            env = min(t / 0.01, 1.0, (dur - t) / 0.01)
            s = int(vol * env * 32_767 * math.sin(2 * math.pi * freq * t))
            wf.writeframes(struct.pack("<h", max(-32_768, min(32_767, s))))
    log.info("Generated beep: %s", BEEP_PATH)


def _play_beep() -> None:
    try:
        import winsound  # noqa: PLC0415  (Windows only)
        winsound.PlaySound(str(BEEP_PATH), winsound.SND_FILENAME | winsound.SND_SYNC)
    except Exception as exc:
        log.debug("Beep skipped: %s", exc)


# ---------------------------------------------------------------------------
# Port helpers
# ---------------------------------------------------------------------------

def _port_open(host: str, port: int) -> bool:
    try:
        with socket.create_connection((host, port), timeout=0.5):
            return True
    except OSError:
        return False


def _find_frontend_port() -> int | None:
    """Return the first FRONTEND_PORTS entry that is currently listening."""
    for port in FRONTEND_PORTS:
        if _port_open(FRONTEND_HOST, port):
            return port
    return None


def _wait_for_port(host: str, port: int, timeout: float = PORT_WAIT_S) -> bool:
    """Poll host:port until it accepts or timeout expires."""
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if _port_open(host, port):
            return True
        time.sleep(0.5)
    return False


def _wait_for_frontend(timeout: float = PORT_WAIT_S) -> int | None:
    """Poll all FRONTEND_PORTS until one accepts or timeout expires.

    Returns the port number that responded, or None on timeout.
    """
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        port = _find_frontend_port()
        if port is not None:
            return port
        time.sleep(0.5)
    return None


# ---------------------------------------------------------------------------
# Step 1 — wait for double-clap (existing ClapDetector, unmodified)
# ---------------------------------------------------------------------------

def _wait_for_clap() -> None:
    """Block until a double-clap is detected, then return.

    A 5-second intra-session cooldown prevents the callback from firing
    multiple times in rapid succession (which would flood WebSocket toasts).

    The sounddevice InputStream is opened here and closed on return so the
    microphone is fully released before pyaudio opens it for voice detection.
    """
    import sounddevice as sd                      # noqa: PLC0415
    from core.wake_system import ClapDetector     # noqa: PLC0415

    clap_event   = threading.Event()
    detector     = ClapDetector()
    _last_clap   = [0.0]   # mutable cell — tracks last accepted clap time

    def _cb(indata, frames, time_info, status):
        now = time.monotonic()
        if now - _last_clap[0] < CLAP_COOLDOWN_S:
            return  # within cooldown — ignore
        chunk = indata[:, 0] if indata.ndim > 1 else indata.flatten()
        if detector.process_chunk(chunk):
            _last_clap[0] = now
            clap_event.set()

    log.info("Listening for double-clap …")
    with sd.InputStream(
        callback=_cb,
        channels=1,
        samplerate=16_000,
        blocksize=1_280,
        dtype="int16",
    ):
        clap_event.wait()
    # Context manager exit closes the stream — mic released here.


# ---------------------------------------------------------------------------
# Step 2 — confirm with voice (existing WakeSystem, unmodified)
# ---------------------------------------------------------------------------

def _confirm_voice() -> bool:
    """Listen VOICE_TIMEOUT seconds for the wake phrase.

    Uses WakeSystem.listen_for_wake() which internally uses pyaudio.
    The sounddevice stream from _wait_for_clap() is already closed at this
    point, so both libraries share PortAudio without conflict.

    Returns True if phrase detected, False on timeout.
    If openWakeWord or pyaudio is unavailable the function logs a warning and
    returns True (fail-open: clap alone is sufficient in that case).
    """
    try:
        from core.wake_system import WakeSystem  # noqa: PLC0415
    except Exception as exc:
        log.warning("WakeSystem unavailable (%s) — skipping voice confirm", exc)
        return True

    wake = WakeSystem()
    log.info(">>> Voice window open — say your wake phrase now (%.0fs) <<<", VOICE_TIMEOUT)
    print(f"[ARIA] Voice window open — say your wake phrase now ({VOICE_TIMEOUT:.0f}s)", flush=True)
    result = wake.listen_for_wake(timeout_seconds=VOICE_TIMEOUT)

    if not result:
        # If the fallback returned False due to missing deps, fail-open.
        if wake._oww_model is None:
            log.warning("openWakeWord/pyaudio unavailable — accepting clap-only trigger")
            return True

    return result


# ---------------------------------------------------------------------------
# Step 3 — launch the ARIA stack
# ---------------------------------------------------------------------------

def _launch() -> None:
    """Start backend + frontend if not already running, then open browser.

    Checks both ports before launching anything. If both are already up
    (e.g. from a previous trigger), skips launch and just opens the browser.
    Vite port is detected dynamically across FRONTEND_PORTS so port 3001
    is found just as well as 5173.
    """
    backend_up    = _port_open(BACKEND_HOST, BACKEND_PORT)
    frontend_port = _find_frontend_port()   # None if not running

    if backend_up and frontend_port is not None:
        log.info("ARIA already running (backend :%d, frontend :%d) — opening browser",
                 BACKEND_PORT, frontend_port)
        webbrowser.open(f"http://{FRONTEND_HOST}:{frontend_port}")
        return

    env = os.environ.copy()
    env["PYTHONPATH"] = str(ROOT)

    # On Windows give each process its own console so they don't silently die
    flags = subprocess.CREATE_NEW_CONSOLE if sys.platform == "win32" else 0

    if not backend_up:
        log.info("Starting ARIA backend …")
        subprocess.Popen(
            [sys.executable, str(ROOT / "api" / "main.py")],
            cwd=ROOT,
            env=env,
            creationflags=flags,
        )

    if frontend_port is None:
        npm = "npm.cmd" if sys.platform == "win32" else "npm"
        log.info("Starting ARIA frontend …")
        subprocess.Popen(
            [npm, "run", "dev"],
            cwd=ROOT / "frontend",
            creationflags=flags,
        )

    log.info("Waiting for backend on port %d …", BACKEND_PORT)
    if _wait_for_port(BACKEND_HOST, BACKEND_PORT):
        log.info("Backend ready.")
    else:
        log.warning("Backend did not respond within %ds — continuing anyway", PORT_WAIT_S)

    log.info("Waiting for frontend (trying ports %s) …", FRONTEND_PORTS)
    frontend_port = _wait_for_frontend()
    if frontend_port is not None:
        log.info("Frontend ready on port %d.", frontend_port)
    else:
        log.warning("Frontend did not respond within %ds — falling back to port %d",
                    PORT_WAIT_S, FRONTEND_PORTS[0])
        frontend_port = FRONTEND_PORTS[0]

    url = f"http://{FRONTEND_HOST}:{frontend_port}"
    log.info("Opening %s", url)
    webbrowser.open(url)


# ---------------------------------------------------------------------------
# Main loop
# ---------------------------------------------------------------------------

def main() -> None:
    _ensure_beep()
    log.info("=" * 60)
    log.info("ARIA wake daemon started (PID %d)", os.getpid())
    log.info("Phrase: %r  |  Voice window: %.0fs  |  Cooldown: %ds",
             "see config.settings.wake_phrase", VOICE_TIMEOUT, COOLDOWN_S)
    log.info("Vite ports (in order): %s", FRONTEND_PORTS)
    log.info("=" * 60)

    while True:
        try:
            # ── Step 1: wait for double-clap ──────────────────────────────
            _wait_for_clap()
            log.info("Double-clap detected.")

            # ── Step 2: auditory acknowledgement ──────────────────────────
            _play_beep()
            # Brief pause gives PortAudio time to fully release the sd stream
            # before pyaudio opens the same device inside WakeSystem.
            time.sleep(0.15)

            # ── Step 3: voice confirmation ─────────────────────────────────
            if _confirm_voice():
                log.info("Voice confirmed — launching ARIA stack.")
                _launch()
                log.info("Cooling down for %ds …", COOLDOWN_S)
                time.sleep(COOLDOWN_S)
            else:
                log.info("Voice not confirmed (timeout) — 5s pause before re-arming.")
                time.sleep(5)  # prevent immediate re-trigger on stray claps

        except KeyboardInterrupt:
            log.info("Wake daemon stopped by user (KeyboardInterrupt).")
            break
        except Exception as exc:
            log.exception("Unexpected error in wake loop (restarting in 5s): %s", exc)
            time.sleep(5)


if __name__ == "__main__":
    main()
