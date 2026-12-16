#!/usr/bin/env python3
"""Active Jira link for CI: extract USS-#### keys, link always, comment via
Jira REST API only when JIRA_EMAIL + JIRA_API_TOKEN secrets exist.
Never fails CI (uninterrupted): exits 0 on missing secrets / API errors."""
import base64, json, os, re, sys, urllib.request, urllib.error
text = " ".join([os.environ.get("COMMIT_MSG",""), os.environ.get("PR_TITLE",""), os.environ.get("PR_BODY","")])
keys = sorted(set(re.findall(r"\bUSS-\d+\b", text)))
base = os.environ.get("JIRA_BASE_URL","https://pianomanuel.atlassian.net").rstrip("/")
summary = os.environ.get("GITHUB_STEP_SUMMARY")
lines = ["## Jira link (USS)"]
if not keys:
    lines.append("No USS-#### key in commit/PR text. Add one (e.g. USS-2736) to auto-link.")
for k in keys:
    lines.append(f"- [{k}]({base}/browse/{k})")
email, token = os.environ.get("JIRA_EMAIL",""), os.environ.get("JIRA_API_TOKEN","")
if keys and email and token:
    auth = base64.b64encode(f"{email}:{token}".encode()).decode()
    run = f"{os.environ.get('GITHUB_SERVER_URL','https://github.com')}/{os.environ.get('GITHUB_REPOSITORY','')}/actions/runs/{os.environ.get('GITHUB_RUN_ID','')}"
    body = {"body":{"type":"doc","version":1,"content":[{"type":"paragraph","content":[
        {"type":"text","text":f"CI {os.environ.get('GITHUB_WORKFLOW','')} #{os.environ.get('GITHUB_RUN_NUMBER','')} "
         f"({os.environ.get('GITHUB_REF_NAME','')}@{os.environ.get('GITHUB_SHA','')[:8]}): {run}"}]}]}}
    for k in keys:
        req = urllib.request.Request(f"{base}/rest/api/3/issue/{k}/comment",
            data=json.dumps(body).encode(), method="POST",
            headers={"Authorization":f"Basic {auth}","Content-Type":"application/json","Accept":"application/json"})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                lines.append(f"- {k}: Jira comment posted ({r.status})")
        except Exception as e:  # uninterrupted: report, never block
            lines.append(f"- {k}: Jira comment skipped ({type(e).__name__})")
elif keys:
    lines.append("Jira API comment skipped: add repo secrets JIRA_EMAIL + JIRA_API_TOKEN to activate. Links above are live.")
out = "\n".join(lines)+"\n"
print(out)
if summary:
    open(summary,"a").write(out)
sys.exit(0)
