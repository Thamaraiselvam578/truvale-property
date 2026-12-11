# Architecture Decisions

## Phase 0 repository audit
- Repository was **empty** at audit time: no package manager files, routes, scripts, env examples or tests. Nothing to retain or migrate.
- Input documents: `AGENT_INSTRUCTIONS.md`, `PROJECT_MASTER_PLAN.md`, `docs/reference/real_estate_platform_flow.pdf`.
- Node v22 / npm 10 used for the baseline. Production Node version is not yet chosen.
- Nothing was run against a database, S3, SMS or maps provider; none are configured.

## ADR-001 Stack (accepted)
Next.js App Router + React + MUI (JavaScript), separate Express API, Prisma, PostgreSQL. Source: agent contract rule 2.
The flow chart lists Tailwind CSS and "Django REST Framework / Node.js"; the contract overrides these (MUI, Node.js).

## ADR-002 Monorepo with npm workspaces (accepted)
`apps/web`, `apps/api`, `packages/shared` (only if real shared code appears). Single API boundary: web calls Express; no duplicate Next route handlers.

## ADR-003 Baseline tooling without dependencies (accepted)
Phase 0 `lint` is a dependency-free script enforcing the JavaScript-only and docs rules; `test` uses `node --test`. ESLint replaces `lint` in Phase 1. `build`/`dev`/`db:*` fail loudly until their phase so no fake success is possible.

## Open questions needing a human decision (reconcile before the listed phase)
The flow chart and the master plan differ. Conservative defaults are noted; none are implemented yet.

| # | Topic | Flow chart | Master plan / contract | Default until decided | Decide before |
|---|---|---|---|---|---|
| Q1 | Sign-in method | Mobile number + OTP | Email + password, secure cookie session; OTP rate limits mentioned | Email/password first; phone captured and normalised; OTP via approved provider later | Phase 3 |
| Q2 | Product focus | Land listings first | General Indian property, land included | Build the general model; make land a first-class type with land fields | Phase 2 |
| Q3 | Location hierarchy | State → District → Taluk → Village dropdowns | State/district/city/locality/pincode; managed hierarchy "only if needed" | Add optional `taluk` and `village` fields on address; defer managed dropdown tables to post-MVP | Phase 2 |
| Q4 | Contact visibility | Browse freely; OTP wall to view owner contact; per-listing privacy (logged-in buyers / public / hidden) | Contact only under consent and abuse controls | Per-listing contact visibility enum; contact reveal requires login, is rate-limited and logged | Phase 6 |
| Q5 | Contact-view alerts | Audit log + instant SMS to owner | SMS only via approved provider | Audit log in MVP; SMS behind a feature flag (paid service needs approval) | Phase 8 |
| Q6 | Media limits | Max 3 photos, 10 MB total, AWS S3 | Presigned/controlled upload, allowlist, signature checks | Adopt 3 photos / 10 MB initially as configurable limits; S3-compatible storage behind an adapter; bucket creation needs approval | Phase 6-7 |
| Q7 | Maps | Google Maps pin + map search | Map/list toggle foundation; location approximation | Store optional lat/lng with precision control; Google Maps key needs approval and billing | Phase 5 |
| Q8 | Database | not stated | PostgreSQL | PostgreSQL | Phase 1 |
| Q9 | Flow-chart Phase 2/3 items (WhatsApp/email alerts, AI search, promoted ads, payments, native apps) | Phases 2-3 | Post-MVP, behind flags | Post-MVP roadmap (Phase 12) | Phase 12 |
