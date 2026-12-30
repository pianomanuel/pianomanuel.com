#!/usr/bin/env python3
"""Publish gate: private-absent + gate-present, separate checks. Fails pipeline."""
import os, re, sys
fail = []
def read(p):
    try: return open(p, encoding="utf-8", errors="ignore").read()
    except FileNotFoundError: return ""
# private-absent
for p in ["tts-room", "private", "stories", ".env"]:
    if os.path.exists(p): fail.append(f"private path present: {p}")
for root, _, files in os.walk("."):
    if "/.git" in root: continue
    for f in files:
        if re.search(r"\.(mp3|m4a|wav|aac|ogg|flac)$", f, re.I):
            fail.append(f"audio in public repo: {os.path.join(root,f)}")
# gate-present
listen = read("listen-room.html")
for marker in ["18+", "passcode", "Unlock", "gate.js"]:
    if marker not in listen: fail.append(f"Listen gate marker missing: {marker}")
index = read("index.html")
if "listen-room.html" not in index: fail.append("index missing Listen door")
for p in ["sites/s1/index.html", "sites/s2/index.html", "VERSION"]:
    if not os.path.exists(p): fail.append(f"missing {p}")
# no private titles/media links on S1/S2 public pages
for p in ["sites/s1/index.html", "sites/s2/index.html"]:
    t = read(p)
    if re.search(r"\.(mp3|m4a|wav)\b", t, re.I): fail.append(f"media link on {p}")
print("private-absent:", "FAIL" if any("private" in f or "audio" in f or "media" in f for f in fail) else "PASS")
print("gate-present:", "FAIL" if any("gate" in f or "Listen door" in f for f in fail) else "PASS")
print("version:", read("VERSION").strip())
if fail:
    print("\n".join("::error::" + f for f in fail)); sys.exit(1)
print("gate-check PASS (playback/controls: Robert iPhone verdict owed)")
