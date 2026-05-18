"""Register (or remove) the ARIA wake daemon as a Windows Task Scheduler task.

Run ONCE, as Administrator, from the project root:

    python setup_wake_task.py           # register — starts at every Windows login
    python setup_wake_task.py --remove  # unregister
    python setup_wake_task.py --status  # show task info

The task runs wake_daemon.py with pythonw.exe (no console window) at login,
with Highest Privileges so the audio device is accessible.

To start the daemon immediately without logging out:
    python wake_daemon.py
"""

from __future__ import annotations

import ctypes
import subprocess
import sys
from pathlib import Path

TASK_NAME = "ARIA_WakeDaemon"
ROOT      = Path(__file__).resolve().parent


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _is_admin() -> bool:
    try:
        return bool(ctypes.windll.shell32.IsUserAnAdmin())
    except Exception:
        return False


def _pythonw() -> Path:
    """Return pythonw.exe path (no console) if it exists, else python.exe."""
    p  = Path(sys.executable)
    pw = p.parent / "pythonw.exe"
    return pw if pw.exists() else p


def _require_admin() -> None:
    if not _is_admin():
        print(
            "\nWARNING: Not running as Administrator.\n"
            "Task Scheduler may refuse to set 'Highest Privileges'.\n"
            "Right-click your terminal → 'Run as administrator', then retry.\n"
        )


# ---------------------------------------------------------------------------
# Actions
# ---------------------------------------------------------------------------

def register() -> None:
    _require_admin()

    daemon = ROOT / "wake_daemon.py"
    if not daemon.exists():
        print(f"ERROR: {daemon} not found. Run this script from the project root.")
        sys.exit(1)

    pythonw  = _pythonw()
    task_run = f'"{pythonw}" "{daemon}"'

    cmd = [
        "schtasks", "/Create",
        "/TN", TASK_NAME,
        "/TR", task_run,
        "/SC", "ONLOGON",        # trigger: at user login
        "/RL", "HIGHEST",        # run with highest available privileges
        "/F",                    # overwrite if task already exists
    ]

    print(f"Registering Task Scheduler task: {TASK_NAME!r}")
    print(f"  Python  : {pythonw}")
    print(f"  Script  : {daemon}")
    print(f"  Trigger : At login")
    print()

    result = subprocess.run(cmd, capture_output=True, text=True)

    if result.returncode == 0:
        print(f"Task {TASK_NAME!r} registered successfully.")
        print()
        print("The wake daemon will start automatically at the NEXT Windows login.")
        print(f"To start it RIGHT NOW (no restart needed):")
        print(f"  python \"{daemon}\"")
        print()
        print("Usage after daemon is running:")
        print("  1. Double-clap near your microphone")
        print("  2. Hear the beep — then say your wake phrase (default: 'hey aria')")
        print("  3. ARIA backend + frontend start; browser opens automatically")
    else:
        err = (result.stderr or result.stdout).strip()
        print(f"ERROR: schtasks failed (exit {result.returncode}):\n{err}")
        print()
        print("Common fix: re-run this script as Administrator.")
        sys.exit(1)


def remove() -> None:
    _require_admin()
    print(f"Removing task {TASK_NAME!r} …")
    result = subprocess.run(
        ["schtasks", "/Delete", "/TN", TASK_NAME, "/F"],
        capture_output=True, text=True,
    )
    if result.returncode == 0:
        print(f"Task {TASK_NAME!r} removed. Wake daemon will no longer auto-start.")
    else:
        err = (result.stderr or result.stdout).strip()
        print(f"ERROR: {err}")
        sys.exit(1)


def status() -> None:
    result = subprocess.run(
        ["schtasks", "/Query", "/TN", TASK_NAME, "/FO", "LIST", "/V"],
        capture_output=True, text=True,
    )
    if result.returncode == 0:
        print(result.stdout)
    else:
        print(f"Task {TASK_NAME!r} not found (not registered).")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    args = sys.argv[1:]
    if "--remove" in args:
        remove()
    elif "--status" in args:
        status()
    else:
        register()
