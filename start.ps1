# ARIA startup script — launches the FastAPI server via the hardened launcher
# (OS trust store TLS + OpenMP duplicate-runtime workaround). Keep this in sync
# with scripts/run_backend.py; a bare `python api/main.py` crashes at model load
# with OMP Error #15 and fails HuggingFace downloads behind TLS interception.
$env:PYTHONPATH = $PSScriptRoot
$env:KMP_DUPLICATE_LIB_OK = "TRUE"
Write-Host "ARIA backend starting on http://127.0.0.1:8000 ..."
python scripts/run_backend.py
