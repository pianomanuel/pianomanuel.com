#!/usr/bin/env bash
# Assemble the static publish tree. No bundler: the site is already static files.
set -euo pipefail
out="${1:-dist}"
rm -rf "$out"
mkdir -p "$out"
git archive --format=tar HEAD | tar -x -C "$out"
rm -rf "$out/.github" "$out/.git"
test -f "$out/index.html"
test -f "$out/VERSION"
test -f "$out/CNAME"
echo "built $out at $(git rev-parse --short HEAD) VERSION $(tr -d '\r\n' < "$out/VERSION")"
