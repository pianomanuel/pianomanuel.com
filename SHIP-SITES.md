# Ship Sites — Subfolder Publishing Rule

Robert's order, Dec 23, 2026: "Publish all as a sub folder when creating
new sites from within the ship."

## The rule

Every new site created from within the ship publishes as a subfolder:

- Branch `site/<slug>` off the prod trunk `USS-NIMITZ-FURY`.
- Build in `sites/<slug>/` (index.html inside).
- Verify: private absent, gate present where gated, links resolve at
  subfolder depth (use `../../` for ship-root assets, or the base-aware
  `ship-menu.js`).
- Squash-merge to prod. Live at `pianomanuel.com/sites/<slug>/`.
- Register it in `sites.json`, on `sites/index.html`, in nav and
  locations, with a Jira story under USS-3685 and a Confluence page.

## What stays top-level

Older decks and pages already linked from email, bookmarks, and the
ship itself keep their top-level URLs working. New subsites are
mirrored into `sites/<slug>/` without breaking the originals.
Listen stays gated; public pages carry no gate.js and no private
content. Eve leads; her voice only, never the system voice.
