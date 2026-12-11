# Truevale — India’s Land & Property Exchange

An India-first verified land and property discovery, listing, enquiry, and moderation platform for agricultural land, residential plots/layouts, farm land, apartments, villas, and commercial parcels.

**JavaScript-only monorepo** — Next.js 16 (App Router) + React 19 + Material UI v6 on the frontend, Node.js + Express 4 + Prisma ORM v5.22.0 on the backend, using SQLite for local development and PostgreSQL for production.

---

## Architecture & Monorepo Layout

```text
apps/
  web/              Next.js 16 App Router frontend (Material UI v6, Google Maps, Firebase Auth)
  api/              Express 4 REST API + Prisma Client + SQLite/PostgreSQL schema & seed
packages/
  shared/           Shared workspace package
docs/
  API_CONTRACT.md             REST API endpoints and request/response schemas
  DATA_MODEL.md               Database ER model, constraints, and indexes
  ARCHITECTURE_DECISIONS.md   Architecture decision records (ADRs)
  IMPLEMENTATION_LOG.md       Phase-by-phase build log and verification notes
  DEPLOYMENT.md               Production runbook, migrations, and smoke tests
  SECURITY_CHECKLIST.md       DPDP compliance, auth hardening, and audit checklist
  POST_MVP_ROADMAP.md         Post-MVP feature roadmap
scripts/
  check-baseline.js           Enforces JS-only, required docs, and no committed .env secrets
tests/                        Automated API & end-to-end journey test suite (Node test runner)
.env.example                  Committed sample environment configuration template
```

---

## Key Features

1. **Land & Property Discovery Engine**
   - Multi-parameter filtering by city, locality, price range (`₹` Crores/Lakhs), purpose (`SALE`, `RENT`, `LEASE`), category (Agricultural Land, Residential Plots, Commercial Plots, Apartments, Villas), and verification status.
   - Shareable URL query state and responsive pagination.
2. **Indian Real Estate & Land Domain Integrity**
   - Indian currency formatting (`₹1.45 Cr`, `₹84 L`) and land/property area units (`SQ_FT`, `SQ_YD`, `ACRE`, `GUNTHA`, etc.).
   - Land ownership proof tracking (`PATTA`, `CHITTA`, `PATTA_CHITTA`, `KHATA`) and RERA registration provenance.
   - Address privacy shielding for listings configured as `REGISTERED_ONLY`.
3. **OTP & Account Onboarding**
   - Mobile number OTP login powered by Firebase Phone Auth (Free Tier) with automatic development OTP fallback (`123456`) when Firebase keys are blank.
   - Email/password login and Land Owner core profile completion wizard (`/auth/complete-profile`) capturing address, PIN code, and optional masked Aadhaar/PAN identity verification.
4. **Frictionless Browsing & Buyer Contact Unlock**
   - Buyers can browse and filter listings without upfront registration.
   - OTP verification wall unlocks direct owner phone, email, `tel:`, and WhatsApp (`wa.me`) contact actions, logs the view in `ContactAccessLog`, and notifies the owner.
   - 10-digit Indian phone enquiry inbox with duplicate prevention, site visit scheduling, and saved property bookmarks.
5. **Interactive Maps & Geospatial Coordinates**
   - Google Maps & Places API integration (`PropertyGoogleMap` and `AddressAutocomplete`) when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is configured, with a graceful coordinate display and external Google Maps directions fallback when omitted.
6. **Auditable Admin & Moderation Desk**
   - Role-guarded `/admin` portal for reviewing pending listings, resolving abuse reports, and inspecting the append-only `AuditLog`.
7. **SEO & Observability**
   - Dynamic `robots.txt` and `sitemap.xml`, OpenGraph/Twitter metadata, Schema.org `RealEstateListing` JSON-LD, and live database readiness check at `/api/v1/health`.

---

## Prerequisites

- **Node.js** `>= 20.x`
- **npm** `>= 10.x`

---

## Environment Configuration (Sample Env)

Copy the committed sample environment file [`.env.example`](.env.example) to `.env` before running locally:

```bash
cp .env.example .env
```

> On Windows PowerShell: `Copy-Item .env.example .env`

`.env` is gitignored so local secrets are never pushed; only `.env.example` is tracked in git.

| Variable | Default / Example | Required | Description |
|---|---|---|---|
| `NODE_ENV` | `development` | Optional | Runtime environment (`development` / `production`) |
| `API_PORT` | `4000` | Optional | Port for the Express API server |
| `DATABASE_URL` | `file:./dev.db` | **Yes** | Prisma database connection string (`dev.db` in `apps/api/prisma/` for SQLite, or PostgreSQL URI in production) |
| `SESSION_SECRET` | `replace-with-long-random-string-min-32-chars` | **Yes** | Secret used to sign session tokens/cookies (minimum 32 chars in production) |
| `CORS_ORIGINS` | `http://localhost:3000` | Optional | Comma-separated allowed frontend origins for CORS |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Optional | Canonical web app URL used for metadata, `robots.txt`, and `sitemap.xml` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Optional | Site base URL for web environment configuration |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api/v1` | Optional | Public API base URL consumed by browser/Next.js requests |
| `API_BASE_URL` | `http://localhost:4000/api/v1` | Optional | Server-side API base URL for Next.js SSR fetches |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | *(blank)* | Optional | Firebase Web API key (blank enables simulated dev OTP `123456`) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | *(blank)* | Optional | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | *(blank)* | Optional | Firebase Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | *(blank)* | Optional | Firebase Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | *(blank)* | Optional | Firebase Messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | *(blank)* | Optional | Firebase App ID |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | *(blank)* | Optional | Google Maps JS & Places API key (blank uses coordinate + Maps link fallback) |

---

## Getting Started

### 1. Install Dependencies & Setup Database

```bash
# Install dependencies across all workspaces
npm install

# Apply Prisma migrations (creates apps/api/prisma/dev.db)
npm run db:migrate

# Seed demo users, amenities, and sample Indian property listings
npm run db:seed
```

### 2. Run Locally

Start the API server and web frontend in separate terminals:

```bash
# Terminal 1: Express REST API (http://localhost:4000)
npm run dev:api

# Terminal 2: Next.js Web App (http://localhost:3000)
npm run dev:web
```

---

## Scripts & Verification

| Command | Description |
|---|---|
| `npm run dev:api` | Start the Express API in watch mode (`http://localhost:4000`) |
| `npm run dev:web` | Start the Next.js frontend dev server (`http://localhost:3000`) |
| `npm run db:migrate` | Run Prisma development migrations |
| `npm run db:seed` | Seed amenities, demo accounts, and demo listings |
| `npm test` | Run the automated Node test suite (`tests/*.test.js`) |
| `npm run lint` | Run API ESLint, Web ESLint, and `scripts/check-baseline.js` |
| `npm run build` | Build all workspaces (`build:web` + `build:api`) |

---

## Seed Demo Accounts

Running `npm run db:seed` creates deterministic demo accounts for local testing. All demo accounts use the password **`Password123!`**:

| Role | Email | Phone | Password |
|---|---|---|---|
| **Property Owner** | `owner.demo@bharatproperty.local` | `+919876543210` | `Password123!` |
| **Agent / Broker** | `agent.demo@bharatproperty.local` | `+919876543211` | `Password123!` |
| **Buyer / Tenant** | `buyer.demo@bharatproperty.local` | `+919876543212` | `Password123!` |
| **Moderator** | `moderator.demo@bharatproperty.local` | `+919876543213` | `Password123!` |
| **Administrator** | `admin.demo@bharatproperty.local` | `+919876543214` | `Password123!` |

---

## Additional Documentation

- [API Contract](docs/API_CONTRACT.md)
- [Data Model](docs/DATA_MODEL.md)
- [Architecture Decisions](docs/ARCHITECTURE_DECISIONS.md)
- [Deployment Runbook](docs/DEPLOYMENT.md)
- [Security Checklist](docs/SECURITY_CHECKLIST.md)
- [Implementation Log](docs/IMPLEMENTATION_LOG.md)
- [Post-MVP Roadmap](docs/POST_MVP_ROADMAP.md)
