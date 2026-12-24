# Deploy Template — Pre and Post (standard)

Robert's order, Dec 23, 2026: "Pre and post deployments follow template."
Every USS-NIMITZ-FURY deployment follows this template. Page:
`sites/deploy-template/`. Machine checklist: `sites/deploy-template/checklist.json`.
Jira story staged: `jira-deploy-template.csv` (source_ref
`DEPLOY-TEMPLATE-20261223`, parent USS-3685, assignee Eve).

## Pre-deployment

1. Story: user story + acceptance; public wording from Robert, clean.
2. Jira: new ticket under epic USS-3685, assignee Eve, 2-day sprint named.
3. Confluence: new page under master index 21626882; trifecta links
   Jira = Confluence = GitHub. Never reuse a page for new work.
4. source_ref unique; dedupe search (label + source_ref) = 0 before
   create/import; any hit stops the import.
5. Branch `site/<slug>` off prod trunk `USS-NIMITZ-FURY`;
   build `sites/<slug>/index.html`; register sites.json + menu.
6. Private-absent PASS: no Listen content/titles, no PHI, private
   route 404. Public pages show Listen as gated door label only.
7. Gate-present PASS, separate line: Listen door locked, 18+
   passcode gate present. Never claim secure from 404 alone.
8. Secret scan PASS: no keys/tokens/passcode value or hash in diff,
   chat, docs, or page.
9. Prior prod SHA recorded. Backout = revert the PR; never history
   rewrite or delete under USS-2678.
10. Robert tap recorded for merge/publish. Deletes, sends, purchases,
    DNS, visibility, R2/card, Azure, ungating Listen: separate named tap.
11. SQA/Zephyr checks named before build; CI blocker never blocks work.

## Deploy

- PR to `USS-NIMITZ-FURY`, body carries prior SHA + backout.
- Squash-merge only. Branch deletion only on Robert's tap.
- Report every merge immediately: PR, squash SHA, prior SHA, backout.

## Post-deployment

1. Fetch live exact URL; verify new content, not only HTTP 200.
2. State Pages lag honestly: repo-verified / live-verified / lagging.
3. Recheck live, separate lines: private-absent, gate-present.
4. Links resolve at subfolder depth; menu + registry updated.
5. Robert iPhone verdict requested. Playback, controls, mic, voice
   are never claimed from a fetch or probe.
6. Jira updated: PR, SHA, live URL, verdict state. Confluence updated.
7. Hourly report carries the merge + five prioritized decisions.
   Future emails each get an individual website page (Dec 23, 2026);
   the deploy report is that page's content.
8. Sprint board updated: done / carried / blocker + tap needed.

## Stop lines

Unknown merge/send outcome: check state first, no blind retry.
Free tiers only. D1 first, online second, hybrid offline public only.
Eve voice only, never system voice. Three taps for Robert decisions.
