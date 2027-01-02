# Documentation and automation timeline

Plan window: January 2, 2027 through January 31, 2027.

This note records what already landed, the remaining documentation work by week, the daily automation pace, and the GitHub settings the owner still needs to add.

## Done this week

- Pull requests #165, #168, #169, and #170 are merged.
- The `dev` branch was reset to the production commit `8e7a528`. The previous `dev` tip is kept on `backup/dev-2027-01-01`.
- The weekly Ship Log is in Confluence.
- The master timeline is in Google Drive S2.

## Documentation milestones by week

| Week | Dates | Milestone |
| --- | --- | --- |
| 1 | January 2 to January 8, 2027 | Add a repository `README.md` that describes the public site, local build, and how to open a pull request. |
| 2 | January 9 to January 15, 2027 | Refresh `docs/CI-CD.md` so it matches the current CI, CD, and daily health-check workflows. |
| 3 | January 16 to January 22, 2027 | Write an architecture note covering the static site layout, the `dev` deploy path, and the production host. |
| 4 | January 23 to January 29, 2027 | Write a runbook for daily health checks, deploy approval, rollback, and the `backup/dev-2027-01-01` restore point. |
| Close | January 30 to January 31, 2027 | Legal pages remain pending owner and attorney review. No publish of revised legal copy until that review is complete. |

## Automation pace

Scheduled work runs once a day. Hourly jobs are not used.

January dates below use Eastern Standard Time. After daylight saving time begins, the same UTC cron is one hour later on the Eastern clock.

| Job | Cron (UTC) | Time (ET) | Where it runs |
| --- | --- | --- | --- |
| CI | None. Runs on every push and pull request. | Event driven | GitHub Actions, `ubuntu-latest`, workflow `.github/workflows/ci.yml` |
| CD | None. Runs after CI succeeds on a push to `dev`, or on manual dispatch. | Event driven | GitHub Actions, `ubuntu-latest`, workflow `.github/workflows/cd.yml` |
| Daily ops health check | `0 13 * * *` | 8:00 AM | GitHub Actions, `ubuntu-latest`, workflow `.github/workflows/daily-ops.yml` |
| D1 export | Not scheduled. The job stays commented out until secrets exist. | Would be daily if enabled | Would run in GitHub Actions |
| Email report | Not scheduled. The job stays commented out until secrets exist. | Would be daily if enabled | Would run in GitHub Actions |

Daily ops is read-only. It builds the site, runs the existing gate check, and checks the public version URL and the `dev` host. It does not deploy.

The scheduled daily ops workflow starts only after `.github/workflows/daily-ops.yml` is on the default branch.

## Owner actions

Add these repository secrets under Settings, Secrets and variables, Actions. Do not commit secret values.

| Secret | Purpose |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare Pages deploy token used by CD. |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account id for the Pages projects. |

Create these GitHub Environments under Settings, Environments:

| Environment | Required setting |
| --- | --- |
| `dev` | Create the environment. Add the owner as a required reviewer. |
| `production` | Create the environment. Add the owner as a required reviewer. |

Until those secrets and environments exist, CD cannot complete a deploy. Daily ops does not need them.
