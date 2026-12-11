# Bharat Property --- Project Master Plan

**Working name:** Bharat Property (rename after checking
trademark/domain availability)\
**Product:** India-first platform for discovering, listing, comparing,
and enquiring about homes, apartments, villas, plots/land, rentals,
resale properties, and selected commercial property.\
**Implementation stack:** Next.js App Router + React + JavaScript only +
Material UI; separate Node.js/Express API; Prisma ORM; PostgreSQL.\
**Primary goal:** A coherent, maintainable, secure, responsive product
with traceable phase gates---not a UI demo.

## 1. Product direction

Study public user-facing patterns from: - 99acres: broad inventory,
locality discovery, property search, alerts and advice. - Magicbricks:
listing discovery, maps, calculators, market information and
owner/agent/developer workflows. - Housing.com: visual discovery,
property media, locality and project exploration. - NoBroker:
owner-first discovery and reducing unnecessary broker friction.

Use these as category references only. Do not copy page layouts
pixel-for-pixel, text, images, branding, or private data. Create a
distinct design system and original copy.

### Product principles

1.  **Search first:** visitors can search and inspect public listings
    before registration.
2.  **India-first data:** state/district/city/locality/pincode; property
    types and units suited to Indian listings.
3.  **Trust with evidence:** distinguish "identity checked", "documents
    submitted", "moderator reviewed", "RERA details supplied", and
    "official source checked". Never label a property legally verified
    based only on a user checkbox.
4.  **Owner and professional paths:** owner, agent, builder/developer,
    buyer, tenant, moderator, and admin experiences.
5.  **No dead ends:** every CTA has a real action or is visibly disabled
    with a reason.
6.  **Mobile quality:** mobile-first listing cards, filters, contact
    flows, and listing submission.
7.  **Performance and discoverability:** SEO-friendly public listing
    pages, pagination, image optimization, metadata, structured data
    only when accurate.
8.  **Privacy:** show contact details only under clear consent and abuse
    controls; private documents are never public.

## 2. Scope and release strategy

### MVP (must be completed first)

-   Public landing page and property search.
-   Search results with filters, sorting, pagination and map/list toggle
    foundation.
-   Property detail page with gallery, facts, location approximation,
    amenities, owner/agent CTA and report listing.
-   Authentication and role-based access.
-   Create/edit/pause/archive listing workflow with image upload.
-   Saved properties and saved searches.
-   Enquiry/lead workflow and notification inbox.
-   User dashboard for listing owner/professional.
-   Admin moderation queue and audit log.
-   PostgreSQL schema, Prisma migrations, seed data, tests, logging,
    deployment documentation.

### Post-MVP (only after MVP is stable)

-   Builder project pages and RERA reference metadata.
-   Locality insights and price trend estimates with source/methodology
    labels.
-   Loan/EMI, stamp duty/registration fee calculators with configurable
    state rules and disclaimers.
-   Appointment scheduling and enquiry status automation.
-   Subscription plans and payments behind feature flags.
-   Multilingual content (English first, architecture ready for Tamil,
    Hindi and other languages).
-   PWA, saved-search alerts, email/SMS/WhatsApp integrations via
    approved providers.
-   Recommendation ranking and duplicate/fraud signals with human
    review.
-   GIS enhancements, nearby facilities, boundary/parcel overlays only
    when licensed data and legal review permit.

## 3. Real-world India-specific domain rules

### Property categories

-   Residential: apartment/flat, independent house, villa, builder
    floor, studio, farmhouse.
-   Land: residential plot, agricultural land, commercial plot,
    industrial land.
-   Rental: residential rent, PG/co-living if product scope includes it.
-   Commercial: office, shop, showroom, warehouse, industrial space.
-   Listing purpose: sale, rent, lease, resale, new project.
-   Listing source: owner, agent, builder/developer. Never infer source
    from user role alone.

### Indian fields

-   Price in INR with numeric amount stored as a decimal-compatible
    database type; never store formatted strings as the canonical value.
-   Areas: store canonical numeric value and unit (`SQ_FT`, `SQ_M`,
    `SQ_YD`, `ACRE`, `CENT`, `GUNTHA`, `HECTARE`, `GROUND`, `OTHER`). Do
    not convert without explicit conversion rules; unit conversions must
    be tested.
-   Address: country default India, state, district, city/town,
    locality, pincode, landmark, optional latitude/longitude, address
    visibility level.
-   Optional apartment details: bedrooms, bathrooms, balconies, floor,
    total floors, furnishing, parking, facing, possession status/date,
    age, maintenance, amenities.
-   Land details: survey number (sensitive; visibility policy), plot
    dimensions, road access, boundary status, land-use category as
    claimed, patta/chitta/RTC or other state-specific record reference
    where applicable, encumbrance/document status as owner-supplied
    information.
-   Project details: developer, project name, phase/tower, possession
    date, RERA state, RERA registration number, supplied evidence,
    checked-at date, check method and reviewer.
-   Store all user-facing claims with provenance: supplied by user,
    extracted from document, moderator-reviewed, or confirmed from an
    official source. Do not state official verification unless a human
    or documented integration actually performed it.

### Legal and trust limitations

-   Real estate and land-record administration varies by state.
    Government land record portals and registration systems are not one
    uniform nationwide ownership API.
-   A RERA registration number or uploaded deed does not by itself prove
    title, absence of encumbrance, lawful land use, or that a sale is
    safe.
-   Provide "information only; independently verify with the relevant
    state authority and qualified legal professional" guidance.
-   Do not collect Aadhaar or other high-risk identity data in MVP
    unless there is a lawful, reviewed necessity. Never store full
    identity numbers casually.
-   Do not build an automated "legal clearance" score. Use evidence
    checklist and human review instead.
-   Government references to investigate for future integrations: state
    RERA portals, Department of Land Resources/DILRMP, state land record
    portals, and NGDRS/IGR systems. Integrations must respect official
    access terms and state coverage.

## 4. User roles and permissions

  -----------------------------------------------------------------------
  Role                                Capabilities
  ----------------------------------- -----------------------------------
  Guest                               Search, view public listings, share
                                      listing, report abuse, start
                                      sign-up/enquiry flow where policy
                                      permits

  Buyer/Tenant                        Save listings/searches, send
                                      enquiries, manage own profile and
                                      enquiries, schedule visits

  Owner                               Manage own listings, respond to
                                      enquiries, manage visits, view
                                      listing analytics

  Agent                               Manage own listings and leads;
                                      optionally team members after team
                                      feature is approved

  Builder                             Manage company/project profiles and
                                      project-linked listings

  Moderator                           Review flagged listings, request
                                      evidence, approve/reject/pause with
                                      reason; cannot change system roles

  Admin                               Manage users/roles, moderation
                                      configuration, categories, feature
                                      flags, audit records; sensitive
                                      actions require audit trail
  -----------------------------------------------------------------------

Authorization must be checked on the server for every protected
operation. Hiding a button is not authorization. Users may only edit
records they own unless an explicit elevated permission exists.

## 5. Page inventory and user workflows

### Public pages

1.  `/` --- landing page: search bar, buy/rent/plots/new projects,
    popular locations, curated listings, trust explanation, clear CTA.
2.  `/properties` --- results page: keyword/location, property
    purpose/type, min/max price, bedrooms, area, furnishing,
    verified-evidence filters, sort, pagination, list/map toggle, empty
    state.
3.  `/properties/[slug]` --- detail page: gallery, price, facts, address
    visibility rules, description, amenities, documents/evidence
    summary, RERA fields when applicable, map, similar listings,
    enquiry/contact/report actions.
4.  `/buy`, `/rent`, `/plots`, `/new-projects` --- SEO landing pages
    using shared search components and canonical filters.
5.  `/locations/[state]/[city]/[locality]` --- locality guide and
    filtered listings; only index pages with meaningful content.
6.  `/projects/[slug]` --- developer project detail (post-MVP unless
    needed for core data model).
7.  `/calculators/emi` and `/calculators/area-converter` --- optional
    MVP if capacity allows; state fees calculator later.
8.  `/about`, `/contact`, `/help`, `/safety`, `/privacy`, `/terms`,
    `/cookies`, `/report-abuse`.
9.  `/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`,
    `/auth/reset-password`, `/auth/verify-email` (or equivalent secure
    flow).

### Authenticated user pages

1.  `/dashboard` --- role-aware overview and next actions.
2.  `/dashboard/profile` --- profile and preferences.
3.  `/dashboard/properties` --- owned listings, status, views and
    enquiry counts.
4.  `/dashboard/properties/new` --- multi-step listing wizard with save
    draft.
5.  `/dashboard/properties/[id]/edit` --- edit owned listing.
6.  `/dashboard/enquiries` and `/dashboard/enquiries/[id]` --- enquiry
    list/detail and status updates.
7.  `/dashboard/saved` --- saved properties.
8.  `/dashboard/saved-searches` --- saved searches and notification
    preferences.
9.  `/dashboard/visits` --- viewing appointments.
10. `/dashboard/notifications` --- notification inbox.
11. `/dashboard/account/security` --- sessions/password change/privacy
    options.

### Admin pages

1.  `/admin` --- operational overview.
2.  `/admin/listings` --- searchable listings and moderation statuses.
3.  `/admin/listings/[id]` --- evidence review, decision/reason, audit
    history.
4.  `/admin/reports` --- reported content and resolution.
5.  `/admin/users` and `/admin/users/[id]` --- account status and role
    management with confirmation.
6.  `/admin/categories`, `/admin/locations`, `/admin/settings` ---
    controlled configuration.
7.  `/admin/audit-logs` --- immutable-style append-only application
    audit records; restrict access.

### Core workflows

**Search:** query input → validated URL filters → API search →
loading/skeleton → results/empty/error → paginate/sort → open detail.
Filters must be shareable via URL.

**Publish listing:** authenticate → choose listing type/purpose →
address → property facts → price/area → media → disclosures/evidence →
preview → submit → moderation pending → moderator decision → publish or
request changes. Save draft between steps. Never publish a listing
marked rejected/blocked.

**Enquiry:** user views listing → submits validated enquiry with consent
→ duplicate/rate-limit checks → persist enquiry → notify listing owner →
status tracking → close/archive. Do not expose buyer phone/email to
other users without clear consent and policy.

**Moderation:** flagged/pending queue → inspect listing and evidence →
approve/request changes/reject/pause → mandatory reason → notify owner →
append audit record.

**Visit:** select available slot → check timezone and double-booking
transactionally → create request → owner accepts/declines → reminders
only when provider is configured.

**Authentication:** sign-up → normalized email/phone handling → secure
password hash → verification/reset token stored hashed and expiring →
secure cookie session → logout/revoke. Do not place bearer tokens in
localStorage.

## 6. Recommended architecture and repository structure

Prefer a simple monorepo with npm workspaces only if the team benefits
from it. Avoid premature complexity.

``` text
bharat-property/
  apps/
    web/
      app/
        (public)/
        (auth)/
        (dashboard)/
        (admin)/
        api/                 # only if intentionally using Next route handlers; do not duplicate Express APIs
      components/
        layout/
        property/
        search/
        forms/
        feedback/
      features/
        auth/
        listings/
        search/
        enquiries/
        saved/
        visits/
        moderation/
      lib/
        api-client.js
        auth.js
        metadata.js
        formatters.js
        validators/
      theme/
        index.js
      public/
    api/
      src/
        app.js
        server.js
        config/
        middleware/
        modules/
          auth/
          users/
          listings/
          search/
          media/
          enquiries/
          saved/
          visits/
          moderation/
          notifications/
          admin/
        services/
        utils/
        jobs/                # only when a job runner is added
      prisma/
        schema.prisma
        migrations/
        seed.js
      tests/
  packages/
    shared/                  # optional; add only when real shared code exists
  docs/
    IMPLEMENTATION_LOG.md
    ARCHITECTURE_DECISIONS.md
    API_CONTRACT.md
    DATA_MODEL.md
    SECURITY_CHECKLIST.md
    DEPLOYMENT.md
  .env.example
  .gitignore
  package.json
  README.md
```

Use a single API boundary consistently. Recommended default: Next.js web
app calls Express API via a small `api-client.js`; public pages can use
server-side API calls. Do not create duplicate implementations in Next
route handlers and Express.

### Backend module pattern

Within each domain, keep a predictable structure: - `*.routes.js`: route
declarations. - `*.controller.js`: HTTP parsing/status codes only. -
`*.service.js`: business rules and transaction orchestration. -
`*.validation.js`: request schemas. - `*.serializer.js`: safe response
shaping. - `*.test.js`: tests. Do not force a repository layer into
every module. Add one only when query complexity or reuse warrants it.

### Frontend conventions

-   Server components by default; client components for stateful
    controls only.
-   MUI theme tokens, consistent spacing/type scale, reusable accessible
    primitives.
-   Feature-oriented components; keep page files as composition, not
    business logic.
-   Every async UI has loading, empty, error and success states.
-   Use URL query parameters as the source of truth for search filters.
-   Avoid global state unless cross-page state truly needs it.
-   No fake buttons, fake charts, or hardcoded "live" metrics.

## 7. Data model outline

Design the Prisma schema deliberately and document relationships before
migrations. Suggested entities: - `User`, `UserProfile`, `Session`,
`EmailVerificationToken`, `PasswordResetToken` - `Organization`,
`OrganizationMember` (if builder/agent teams are in MVP) - `Property`,
`PropertyAddress`, `PropertyFeature`, `Amenity`, `PropertyAmenity` -
`PropertyMedia`, `PropertyDocument`, `PropertyEvidence`,
`ReraReference` - `ListingStatusHistory`, `ModerationReview`,
`AuditLog`, `Report` - `Enquiry`, `EnquiryMessage` (if messaging is
approved) - `SavedProperty`, `SavedSearch` - `VisitRequest`,
`Notification`, `UserNotificationPreference` - `Location` only if
managed canonical location data is needed; do not build a huge location
hierarchy prematurely.

### Schema rules

-   Use UUIDs or cuid consistently; choose one and document it.
-   Add `createdAt`, `updatedAt`; soft-delete only where business/legal
    needs require it.
-   Use database enums for stable internal states; use lookup/config
    tables for admin-managed categories.
-   Store money as `Decimal`, not floating point. Use explicit area
    value + unit.
-   Add indexes for common filters: status, purpose, type,
    city/locality, price, bedrooms, created date, owner, slug. Confirm
    query plans before adding exotic indexes.
-   Slug uniqueness and collision handling must be deterministic.
-   Avoid storing arrays of relational entities as JSON when relations
    need filtering/constraints.
-   Use transactions for status transitions and visit-slot conflict
    prevention.
-   Store private media objects under non-guessable keys and use
    short-lived signed URLs.
-   Record provenance for verification/evidence; never represent a
    boolean `verified=true` without reviewer/method/timestamp evidence.

## 8. API contract outline

Use `/api/v1`. Validate query, params, body and file metadata.

-   `POST /auth/register`
-   `POST /auth/login`
-   `POST /auth/logout`
-   `POST /auth/forgot-password`
-   `POST /auth/reset-password`
-   `GET /auth/me`
-   `GET /properties`
-   `GET /properties/:slug`
-   `POST /properties` (owner/agent/builder)
-   `PATCH /properties/:id`
-   `POST /properties/:id/submit`
-   `POST /properties/:id/pause`
-   `POST /properties/:id/media/presign` or controlled upload endpoint
-   `POST /properties/:id/enquiries`
-   `POST /properties/:id/report`
-   `GET /me/properties`
-   `GET /me/enquiries`
-   `PATCH /enquiries/:id/status`
-   `GET/POST/DELETE /me/saved-properties`
-   `GET/POST/PATCH/DELETE /me/saved-searches`
-   `POST /properties/:id/visits`
-   `PATCH /visits/:id/respond`
-   `/admin/listings`, `/admin/reports`, `/admin/users`,
    `/admin/audit-logs` with explicit permissions.

Document pagination format and validation limits. Use consistent error
codes such as `VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`,
`NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, and `INTERNAL_ERROR`.

## 9. Design system direction

Build a polished, restrained Indian property product: - Editorial,
trustworthy, warm-neutral surfaces; one clear primary brand color;
restrained status colors. - Strong property photography, clean cards,
clear price and location hierarchy. - Avoid excessive gradients,
glassmorphism, floating blobs, random rounded cards, huge hero text, and
generic AI-dashboard patterns. - Use realistic spacing and typography;
no emoji as interface icons. - Desktop: search/filter area and clear
result grid; mobile: compact filter drawer and sticky actions only when
useful. - Property card: media, purpose/status labels, price, title,
locality/city, key facts, seller/source, save action; never show
unsupported trust badges. - Detail page: image gallery, essential facts,
transparent charges/disclaimers, map/location precision controls,
contact panel, evidence/provenance. - MUI components should be themed
rather than styled ad hoc on every page. - Accessibility: keyboard
operation, visible focus, correct labels, adequate contrast, semantic
headings, reduced-motion support.

## 10. Security, reliability, privacy and performance

-   Password hashing with Argon2id or bcrypt configured appropriately.
-   Secure, HttpOnly, SameSite cookies; CSRF protections where
    applicable; rotate/revoke sessions.
-   Rate limits for login, reset, enquiries, report, upload presign and
    OTP flows.
-   Validate and normalize email, phone, pincode, price, area, IDs and
    enums.
-   Authorization checks at service boundary; test cross-user IDOR
    attempts.
-   Restrict CORS to configured origins; set security headers; limit
    request body sizes.
-   Upload allowlist, MIME/signature checks, file size limits, image
    re-encoding where appropriate, malware scanning integration later;
    never trust filename or MIME header alone.
-   No secrets in git; `.env.example` contains placeholders only.
-   PII minimization, account deletion/export policy, consent records
    and retention policy.
-   Structured logs with request IDs; redact credentials and private
    contact details.
-   Database backups and restore rehearsal documented before production.
-   Avoid caching personalized/private responses publicly.
-   Use pagination and bounded query limits; avoid N+1 queries and
    unbounded includes.
-   SEO metadata and structured data must match visible content; no
    fabricated ratings/reviews.
-   Error messages should be useful but not leak internal implementation
    details.

## 11. Phase plan and gates

Each phase is a separate agent chunk. Never advance while the current
phase's gate fails.

### Phase 0 --- Repository audit and execution plan

**Deliver:** repo audit, architecture decisions, initial implementation
log, runnable baseline. **Tasks:** inspect repository, package manager,
environment, existing routes/components, git status; identify what can
be retained; establish scripts and docs. **Gate:** project status and
commands are documented; no existing code overwritten blindly.

### Phase 1 --- Foundation and design system

**Deliver:** workspace/app setup, JavaScript-only linting, Next.js + MUI
theme, Express app health route, Prisma/PostgreSQL connection
configuration, env validation, error handling, README. **Gate:** web and
API start; API health endpoint works; `npm run lint` and `npm run build`
pass; no TS files introduced.

### Phase 2 --- Data model and migrations

**Deliver:** documented ER model, Prisma schema, initial migrations,
deterministic demo seed, indexes and constraints. **Gate:** clean
database migration and seed both succeed twice; schema relations
reviewed; seed labels all demo content.

### Phase 3 --- Authentication and authorization

**Deliver:** register/login/logout/me, secure cookie session,
reset/verification foundations, role middleware, authorization tests.
**Gate:** unauthenticated access denied; user A cannot read/edit user
B's private resources; no token in localStorage; rate limits active.

### Phase 4 --- Public design system and shell

**Deliver:** responsive header/footer, navigation, typography, theme,
reusable cards/buttons/forms/feedback, legal/help shell. **Gate:**
keyboard smoke test, responsive checks, no dead CTAs, page-level
loading/error/empty patterns established.

### Phase 5 --- Home and property search

**Deliver:** landing page, search URL model, search endpoint,
filters/sort/pagination, empty/error states, sample listings. **Gate:**
filters survive refresh/share; invalid filters are rejected; database
search tests cover boundaries; query limits and indexes exist.

### Phase 6 --- Property detail and media

**Deliver:** detail page, gallery, property facts, address visibility,
evidence summary, similar listings, report CTA; safe media handling.
**Gate:** missing/removed listings return proper not-found; private docs
never public; images have size/type controls; SEO metadata accurate.

### Phase 7 --- Listing creation and owner dashboard

**Deliver:** draft wizard, edit, preview, submit, pause/archive, owner
dashboard, status history. **Gate:** incomplete drafts cannot be
published; users cannot mutate others' listings; transitions validated
on server; draft survives navigation.

### Phase 8 --- Enquiries, saved items and visits

**Deliver:** enquiry submission/status, saved properties/searches,
notification inbox, visit requests. **Gate:** duplicate/rate-limit rules
tested; notifications are persisted; double-booking is prevented
transactionally; consent and privacy behavior documented.

### Phase 9 --- Moderation and trust evidence

**Deliver:** admin queue, reports, review decisions,
evidence/provenance, reasoned decisions, audit logs, notification on
outcome. **Gate:** moderator/admin permission tests pass; each decision
is auditable; "verified" labels match evidence states; no legal
guarantee claims.

### Phase 10 --- SEO, performance and accessibility

**Deliver:** metadata/canonical/sitemap/robots, image optimization,
query tuning, accessibility and responsive fixes, core journey e2e
tests. **Gate:** representative mobile/desktop journeys pass; no
critical accessibility issue found; production build passes; no
unsupported schema claims.

### Phase 11 --- Production hardening and deployment

**Deliver:** deployment guide, environment checklist, health/readiness
endpoints, logging, backup/restore plan, CI, smoke tests. **Gate:**
staging deploy tested; migration and rollback strategy documented;
secrets configured out-of-band; restore tested before production.

### Phase 12 --- Post-MVP roadmap

**Deliver:** prioritized proposals for RERA reference checks, state
land-record links, locality insights, calculators, payments, alerts and
multilingual support. **Gate:** each item has user value, source/legal
dependencies, privacy/security risks, effort estimate and acceptance
criteria. Do not build speculative integrations without access and
approval.

## 12. Per-page acceptance checklist

For every page, record: - Route and role/access policy. - Main user
goal. - Data source and loading boundary. - Loading, empty, error,
success and not-found states as applicable. - Form validation and server
validation. - Responsive states (small mobile, large mobile/tablet,
desktop). - Keyboard and screen-reader labels. - SEO metadata for public
pages. - Analytics/events only if approved and privacy-safe. - Tests for
critical business rules. - No dead buttons or fabricated data.

## 13. Required documentation files

-   `README.md`: quick start, stack, scripts, env setup, seed and
    troubleshooting.
-   `docs/IMPLEMENTATION_LOG.md`: phase/chunk checkpoint, exact next
    action, test results, blockers.
-   `docs/ARCHITECTURE_DECISIONS.md`: short ADRs for major choices.
-   `docs/API_CONTRACT.md`: endpoints, schemas, auth, errors,
    pagination.
-   `docs/DATA_MODEL.md`: ER relationships, field provenance, indexing
    choices.
-   `docs/SECURITY_CHECKLIST.md`: threat/risk checklist and reviewed
    status.
-   `docs/DEPLOYMENT.md`: environments, migrations, secrets, backup,
    health checks.

## 14. Implementation log template

``` md
# Implementation Log
Last updated: YYYY-MM-DD HH:mm IST
Current phase: Phase N — name
Current chunk: N.N — short name
Overall status: NOT STARTED | IN PROGRESS | BLOCKED | COMPLETE

## Last known good state
- Commit:
- Web:
- API:
- Database migration:
- Seed:

## Completed
- [x] ...

## In progress
- [ ] ...

## Verification
- Command: ...
- Result: PASS/FAIL
- Notes: ...

## Files changed
- ...

## Known issues / risks
- ...

## Exact next action
1. ...
2. ...
3. ...

## Resume command
Read `AGENT_INSTRUCTIONS.md`, `PROJECT_MASTER_PLAN.md`, and this log. Inspect git status, run the listed checks, then continue from the first unchecked item without repeating completed work.
```

## 15. Token/context interruption recovery

If the model stops, the next run must not guess from chat memory: 1.
Read `AGENT_INSTRUCTIONS.md`. 2. Read this plan and
`docs/IMPLEMENTATION_LOG.md`. 3. Inspect git status/diff and current
package scripts. 4. Run the last known-good checks before changing code.
5. Continue only the first incomplete checklist item. 6. Update the log
after each chunk and before any likely interruption. 7. If the log
conflicts with code, trust the repository state after inspection;
reconcile the log and record the discrepancy. 8. If a requirement is
ambiguous or a legal/financial/security decision has material
consequences, ask for approval or document a safe conservative default.

## 16. Initial demo data and quality rules

-   Seed only synthetic users/listings in local/dev environments.
-   Use a visibly labelled `DEMO` indicator in non-production when demo
    records are shown.
-   Never use real personal phone numbers, real deeds, or fabricated
    testimonials.
-   Include plausible city/locality examples, but mark listing facts and
    prices as sample/demo.
-   Use deterministic seeds and safe demo passwords only in local
    development, with a warning to change them.
-   No production seed may create default admin credentials.

## 17. Research references

-   Magicbricks describes property discovery, location maps,
    calculators, advice/research and alerts:
    https://www.magicbricks.com/aboutus.html
-   Housing.com describes new/resale homes, rentals, plots, commercial
    listings and digital discovery: https://housing.com/about
-   Government of India Department of Land Resources describes DILRMP
    goals and the state-specific nature of land administration:
    https://dolr.gov.in/offerings/schemes-and-services/details/dilrmp-UTMwMTMtQWa
-   DILRMP government portal: https://www.dilrmp.gov.in/
-   NGDRS official portal: https://ngdrs.gov.in/NGDRS_Website/index.php
-   Goa RERA's public explanation of RERA project/agent registration and
    disclosures (example of state authority; not a nationwide legal
    opinion): https://rera.goa.gov.in/functionsAndServicesPage

Review current official state portals and applicable laws before
implementing legal/compliance features. These links inform product
requirements; they are not legal advice.
