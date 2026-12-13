#!/usr/bin/env bash
# Starts a private static preview of the site root on port 8080.
# The forwarded port stays private to the codespace owner (see devcontainer.json).
cd "$(dirname "$0")/.." || exit 1
if curl -s -o /dev/null http://127.0.0.1:8080/; then
  echo "Site preview already running on port 8080"
  exit 0
fi
nohup python3 -m http.server 8080 --bind 0.0.0.0 > /tmp/site-preview.log 2>&1 &
echo "Site preview started on port 8080"
