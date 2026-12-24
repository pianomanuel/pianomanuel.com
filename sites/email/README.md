# Email Website Factory

Standing rule (Robert, Dec 23, 2026): every future Eve email gets its own individual website.

- Page: `sites/email/<slug>/index.html`, black/gold Eve template, 56px targets.
- Email carries exactly one link: `https://pianomanuel.com/sites/email/<slug>/`
- Public-clean only. Never private material, Listen titles/content, PHI, secrets, passcode. Listen = gated door link only.
- Registry: `sites/email/registry.json` + D1 `uss-public.email_website_registry`.
- Flow: draft email -> build page -> SQA (private-absent AND gate-door separate) -> squash-merge -> live verify exact URL -> send email with one link. No send before live verify; unknown send = no blind resend.
- Slug: lowercase subject, non-alphanumeric to `-`, max 80 chars, date suffix on collision.
