# Deployment Runbook & Production Operations

Bharat Property — India-First Property Discovery, Listing, Comparison & Enquiry Platform.

---

## 1. Environment Architecture

The platform operates across three deployment tiers:

| Tier | Purpose | Frontend URL | API Base URL | Database |
|---|---|---|---|---|
| **Local Dev** | Pair-programming & local testing | `http://localhost:3000` | `http://localhost:4000/api/v1` | SQLite (`apps/api/prisma/dev.db`) |
| **Staging** | Pre-release verification & smoke testing | `https://staging.bharatproperty.in` | `https://api-staging.bharatproperty.in/api/v1` | Managed PostgreSQL (v15+) |
| **Production** | Live consumer & owner traffic | `https://bharatproperty.in` | `https://api.bharatproperty.in/api/v1` | Managed PostgreSQL (v15+ Multi-AZ) |

---

## 2. Configuration & Environment Variables

All secrets are managed out-of-band via encrypted environment stores (e.g. AWS Secrets Manager, Doppler, or platform key vaults). Never commit `.env` files into source control.

### API Service (`apps/api`)

| Variable | Description | Example (Production) | Sensitive? |
|---|---|---|---|
| `NODE_ENV` | Runtime environment mode | `production` | No |
| `PORT` | API listener port | `4000` | No |
| `DATABASE_URL` | PostgreSQL connection pool URL | `postgresql://bp_user:ENC[secret]@db.bharatproperty.internal:5432/bp_prod?sslmode=require&connection_limit=20` | **YES** |
| `COOKIE_SECRET` | 32-byte secret for session cookie signing | `ENC[base64_secret_key_32_bytes]` | **YES** |
| `CORS_ORIGIN` | Allowed web frontend origin | `https://bharatproperty.in` | No |
| `RATE_LIMIT_WINDOW_MS` | Rate limiting sliding window (ms) | `900000` (15 mins) | No |
| `RATE_LIMIT_MAX_REQUESTS`| Maximum requests per window per IP | `500` | No |

### Web Service (`apps/web`)

| Variable | Description | Example (Production) | Sensitive? |
|---|---|---|---|
| `NODE_ENV` | Runtime environment mode | `production` | No |
| `PORT` | Web listener port | `3000` | No |
| `NEXT_PUBLIC_APP_URL` | Canonical public application URL | `https://bharatproperty.in` | No |
| `NEXT_PUBLIC_API_URL` | Backend REST API base endpoint | `https://api.bharatproperty.in/api/v1` | No |

---

## 3. Database Migration Runbook

Prisma migrations must be applied prior to swapping traffic to the new web/API containers.

### Migration Commands
```bash
# 1. Inspect migration status against target database
npx prisma migrate status --schema=apps/api/prisma/schema.prisma

# 2. Apply pending migrations safely without schema reset
npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma

# 3. Seed reference and taxonomy data if fresh instance
node apps/api/prisma/seed.js
```

### Zero-Downtime & Backward Compatibility Rules
1. **Expand-and-Contract:** When adding a new column, make it nullable or provide a default value so running API pods continue executing without error.
2. **Never Drop Live Columns:** Do not drop or rename columns in the same release as the code update. First deploy code that stops reading the old column, then drop it in a subsequent migration.
3. **Rollback Strategy:**
   - In the event of a deployment failure, roll back the API container to the previous Docker image tag.
   - For irreversible schema migrations, execute the corresponding down-migration script maintained in `apps/api/prisma/rollbacks/`.

---

## 4. Health Checks & Monitoring

The API provides two operational probes for load balancers (AWS ALB, Cloudflare, Traefik, K8s):

### Liveness Probe
- **Endpoint:** `GET /health`
- **Expected Status:** `200 OK`
- **Payload:** `{"status": "ok", "timestamp": "2026-10-20T..."}`
- **Purpose:** Verifies that the Express event loop is responsive.

### Readiness Probe
- **Endpoint:** `GET /api/v1/health`
- **Expected Status:** `200 OK` (or `503 Service Unavailable` if database is down)
- **Payload:**
```json
{
  "data": {
    "status": "ok",
    "version": "1.0.0",
    "uptimeSeconds": 14205,
    "timestamp": "2026-10-20T22:55:00.000Z",
    "database": {
      "status": "connected",
      "latencyMs": 4
    }
  }
}
```
- **Purpose:** Verifies live database connectivity and roundtrip latency before directing inbound traffic.

---

## 5. Security & Privacy Hardening

1. **Helmet & Headers:**
   - Content Security Policy (CSP), X-Frame-Options (`DENY`), X-Content-Type-Options (`nosniff`), Strict-Transport-Security (`max-age=31536000`).
2. **HTTP-Only Cookies:**
   - Auth session cookie `bp_session` is `httpOnly: true`, `secure: true` (in production), and `sameSite: 'lax'`.
3. **Data Protection (DPDP):**
   - Precise street addresses are shielded (`showExactLocation` flag) from unauthenticated visitors.
   - Phone and email contact details are only shared upon verified enquiry consent.
4. **Immutable Audit Trail:**
   - All moderation reviews, status modifications, and report resolutions write an append-only entry to `AuditLog`.

---

## 6. Backup & Disaster Recovery

- **Automated Snapshots:** Automated daily snapshots of managed PostgreSQL with 30-day retention.
- **Transaction Logs (WAL):** Continuous archiving enabling Point-In-Time Recovery (PITR) up to the last 5 minutes.
- **Restore Testing Protocol:**
  1. Once per quarter, restore the latest automated backup to an isolated staging instance.
  2. Run `npm test` against the restored database to confirm referential integrity.
  3. Validate verification notes and audit records remain intact.

---

## 7. Pre-Deployment Smoke Test Checklist

Before opening DNS traffic to a newly deployed cluster:
- [ ] `GET /health` returns `200 OK`.
- [ ] `GET /api/v1/health` returns `200 OK` with database `latencyMs < 20`.
- [ ] `GET /robots.txt` disallows `/admin/`, `/dashboard/`, `/api/`.
- [ ] `GET /sitemap.xml` returns valid XML containing published listing canonical URLs.
- [ ] Core property search query returns expected seed listings.
- [ ] End-to-end journey tests pass: `node --test --test-concurrency=1 "tests/*.test.js"`.
