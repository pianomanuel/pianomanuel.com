#!/usr/bin/env bash
# Smoke-check a deployed site URL. Follows redirects.
# Cloudflare may challenge GitHub-hosted runners on the custom domain
# (HTTP 403, cf-mitigated: challenge). Callers can pass a Pages origin
# that serves the same deployment when the public hostname challenges.
set -euo pipefail
base="${1:?usage: smoke-check.sh BASE_URL [EXPECTED_VERSION]}"
want="${2:-}"
base="${base%/}"

probe() {
  local url=$1 out=$2 hdr=$3
  local code
  code=$(curl -sS -D "$hdr" -o "$out" -w '%{http_code}' -L --max-time 30 "$url" || true)
  if grep -qi '^cf-mitigated: challenge' "$hdr"; then
    echo "challenge $code $url"
    return 2
  fi
  echo "$code $url"
  [ "$code" = "200" ]
}

fail=0
if ! probe "$base/VERSION" /tmp/smoke-version.txt /tmp/smoke-version.hdr; then
  echo "::error::VERSION check failed for $base"
  exit 1
fi
got=$(tr -d '\r\n' < /tmp/smoke-version.txt)
echo "VERSION live=$got want=${want:-any}"
if [ -n "$want" ] && [ "$got" != "$want" ]; then
  echo "::error::VERSION $got != $want"
  fail=1
fi

for path in / /login.html /bridge.html /sites/s1/ /sites/s2/ /listen-room.html; do
  if ! probe "$base$path" /tmp/smoke-page.txt /tmp/smoke-page.hdr; then
    echo "::error::smoke failed $base$path"
    fail=1
  fi
done

probe "$base/listen-room.html" /tmp/smoke-listen.txt /tmp/smoke-listen.hdr || true
grep -q "18+" /tmp/smoke-listen.txt || { echo "::error::gate marker 18+ absent at $base"; fail=1; }
grep -qi "passcode" /tmp/smoke-listen.txt || { echo "::error::passcode gate absent at $base"; fail=1; }

if [ "$fail" != "0" ]; then exit 1; fi
echo "smoke PASS $base VERSION $got"
