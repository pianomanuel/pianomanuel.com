# CI and CD

GitHub Actions runs the checks and deploys. Cursor and Grok are not part of the build or deploy path.

## What runs

**CI** (`.github/workflows/ci.yml`) runs on every pull request and every push.

1. Install: Python 3.12 and Node 22. This static site has no package lockfile and no dependency install.
2. Lint: no ESLint, Ruff, or TypeScript config is configured. CI syntax-checks tracked `.js` files with `node --check`, and shell scripts with `bash -n`.
3. Build: `.github/scripts/build-site.sh` writes the static tree to `dist/`.
4. Test: `.github/scripts/gate-check.py` checks private-absent and gate-present.

A push to `dev` also uploads the `dist/` artifact for that commit.

**CD** (`.github/workflows/cd.yml`) starts only after CI succeeds on a push to `dev`. The `dev` branch is the deploy branch. The default branch is `USS-NIMITZ-FURY`.

Order:

1. Deploy that commit to the existing dev host, Cloudflare Pages project `pianomanuel-dev`.
2. Smoke-check `https://pianomanuel-dev.pages.dev` for `VERSION`, home, login, Bridge, S1, S2, and the Listen 18+ passcode gate.
3. www gate: confirm the current production origin responds. `www.pianomanuel.com` and `pianomanuel.com` are the same Pages project, `pianomanuel-com`.
4. Deploy the same commit to that production project only after the `production` environment allows it.
5. Smoke-check `https://pianomanuel-com.pages.dev`, then www and the apex. If Cloudflare challenges the GitHub runner on the custom domain, the origin smoke is the pass condition and the challenge is a warning.

GitHub Pages remains configured on `USS-NIMITZ-FURY`. Public DNS for the apex and www currently points at `pianomanuel-com.pages.dev`, so the Cloudflare Pages deploy is what changes the live site.

There is no scheduled workflow. CI and CD cancel an in-progress run when a newer commit arrives on the same ref.

## GitHub settings the owner must add

Repository secrets, Settings → Secrets and variables → Actions:

| Secret | Purpose |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Token with Cloudflare Pages edit permission for this account. Used only by CD. |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account id for the Pages projects. |

Optional secrets already used by CI, not required for deploy:

| Secret | Purpose |
| --- | --- |
| `JIRA_EMAIL` | Jira link step. The step is skipped in practice when unset. |
| `JIRA_API_TOKEN` | Jira link step. |

Environments, Settings → Environments:

| Environment | Used by | What to set |
| --- | --- | --- |
| `dev` | Deploy dev | Create it. No approval required unless you want one. |
| `production` | Deploy prod | Create it. Add yourself as a required reviewer so prod waits for your approval. |

Do not put secret values in the repository.

## Manual run

Actions → CD → Run workflow deploys the selected commit through the same dev, smoke, www, and production-approval path. Prefer a push to `dev` so CI runs first.
