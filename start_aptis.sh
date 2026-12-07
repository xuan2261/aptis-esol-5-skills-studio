#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
PORT=8765
echo "Starting Aptis ESOL 5-Skills Master Studio (v3.6) at http://127.0.0.1:${PORT}/"
(sleep 1 && (open "http://127.0.0.1:${PORT}/" 2>/dev/null || xdg-open "http://127.0.0.1:${PORT}/" 2>/dev/null || true)) &
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "${PORT}" --bind 127.0.0.1
else
  python -m http.server "${PORT}" --bind 127.0.0.1
fi
