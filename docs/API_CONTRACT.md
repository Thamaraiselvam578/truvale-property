# Bharat Property — API Contract (v1)

Base URL: `/api/v1`

## Standard Envelopes

### Success Envelope
```json
{
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "message": "Optional human-readable notice"
  }
}
```

### Error Envelope
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description",
    "details": [
      { "field": "email", "message": "A valid email address is required." }
    ]
  }
}
```

### Standard Error Codes
- `VALIDATION_ERROR` (400): Request parameters or body failed schema checks.
- `UNAUTHENTICATED` (401): Missing or expired session cookie.
- `INVALID_CREDENTIALS` (401): Email/password combination does not match.
- `FORBIDDEN` (403): User lacks permissions or account is suspended.
- `NOT_FOUND` (404): Requested entity does not exist.
- `CONFLICT` (409): Unique constraint violation (e.g., duplicate email or phone).
- `RATE_LIMITED` (429): Too many requests within rate limit window.
- `INTERNAL_ERROR` (500): Unhandled server exception.

---

## Authentication Endpoints

### 1. Register User
- **Method:** `POST`
- **Path:** `/api/v1/auth/register`
- **Rate Limit:** 20 req / 15 min
- **Public:** Yes
- **Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Min8CharactersPassword",
  "displayName": "Ramesh Sharma",
  "role": "BUYER_TENANT | OWNER | AGENT | BUILDER",
  "phone": "+919876543210",
  "companyName": "Optional company",
  "reraNumber": "Optional agent/builder RERA registration",
  "city": "Bengaluru",
  "state": "Karnataka"
}
```
- **Response (201 Created):** Sets `bp_session` HTTP-only cookie.
```json
{
  "data": {
    "user": {
      "id": "cuid...",
      "email": "user@example.com",
      "phone": "+919876543210",
      "role": "OWNER",
      "status": "ACTIVE",
      "profile": {
        "displayName": "Ramesh Sharma",
        "avatarUrl": null,
        "companyName": null,
        "reraNumber": null,
        "city": "Bengaluru",
        "state": "Karnataka"
      },
      "createdAt": "2026-10-20T16:00:00.000Z"
    }
  },
  "meta": {
    "message": "Account registered successfully."
  }
}
```

### 2. Login
- **Method:** `POST`
- **Path:** `/api/v1/auth/login`
- **Rate Limit:** 20 req / 15 min
- **Public:** Yes
- **Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```
- **Response (200 OK):** Sets `bp_session` HTTP-only cookie. Returns user profile data.

### 3. Logout
- **Method:** `POST`
- **Path:** `/api/v1/auth/logout`
- **Auth Required:** Yes (`bp_session` cookie)
- **Response (200 OK):** Invalidates session in DB and clears `bp_session` cookie.

### 4. Current User (`/me`)
- **Method:** `GET`
- **Path:** `/api/v1/auth/me`
- **Auth Required:** Yes (`bp_session` cookie)
- **Response (200 OK):**
```json
{
  "data": {
    "user": {
      "id": "cuid...",
      "email": "user@example.com",
      "phone": "+919876543210",
      "role": "OWNER",
      "status": "ACTIVE",
      "profile": {
        "displayName": "Ramesh Sharma",
        "avatarUrl": null,
        "companyName": null,
        "reraNumber": null,
        "city": "Bengaluru",
        "state": "Karnataka"
      },
      "createdAt": "2026-10-20T16:00:00.000Z"
    }
  }
}
```

---

## Engagement, Saved Items & Visits Endpoints (Phase 8)

### 1. Submit Enquiry
- **Method:** `POST`
- **Path:** `/api/v1/properties/:id/enquiries`
- **Rate Limit / Duplicate Rule:** Only 1 enquiry per email/phone per property per hour.
- **Public / Authenticated:** Either (attaches `buyerId` if authenticated).
- **Request Body:**
```json
{
  "name": "Rohan Mehra",
  "email": "rohan@example.com",
  "phone": "9845012345",
  "message": "Interested in site inspection.",
  "consentGiven": true
}
```
- **Response (201 Created):** Returns created enquiry record and increments `enquiriesCount`. Notifies owner.

### 2. Get User Enquiries
- **Method:** `GET`
- **Path:** `/api/v1/me/enquiries?type=received|sent`
- **Auth Required:** Yes
- **Response (200 OK):** Returns `{ data: { received: [...], sent: [...] } }` or array based on type query.

### 3. Update Enquiry Status
- **Method:** `PATCH`
- **Path:** `/api/v1/enquiries/:id/status`
- **Auth Required:** Yes (Owner only)
- **Request Body:** `{ "status": "CONTACTED" }` (Allowed: `NEW`, `CONTACTED`, `VISIT_SCHEDULED`, `CLOSED`, `SPAM`).

### 4. Bookmark / Unbookmark Property
- **Method:** `POST` / `DELETE`
- **Path:** `/api/v1/properties/:id/save`
- **Auth Required:** Yes
- **Response (200 OK):** Returns `{ data: { saved: true|false } }`.

### 5. Get Saved Properties
- **Method:** `GET`
- **Path:** `/api/v1/me/saved-properties`
- **Auth Required:** Yes
- **Response (200 OK):** Returns list of saved properties with address, features, and media.

### 6. Schedule Site Visit
- **Method:** `POST`
- **Path:** `/api/v1/properties/:id/visits`
- **Auth Required:** Yes
- **Request Body:**
```json
{
  "visitDate": "2026-10-25",
  "timeSlot": "10:00 - 12:00",
  "notes": "Optional notes"
}
```
- **Double-booking Prevention:** Rejects if another visit is already confirmed for this slot with 409 `CONFLICT`.

### 7. Respond to Visit
- **Method:** `PATCH`
- **Path:** `/api/v1/visits/:id/respond`
- **Auth Required:** Yes (Owner only)
- **Request Body:** `{ "status": "CONFIRMED" | "DECLINED" | "COMPLETED" | "CANCELLED" }`

### 8. Notifications
- **Method:** `GET /api/v1/me/notifications` — returns unread count and latest 50 notifications.
- **Method:** `PATCH /api/v1/notifications/:id/read` — marks single notification as read.
- **Method:** `PATCH /api/v1/notifications/read-all` — marks all unread notifications as read.

---

## Moderation & Trust Evidence Endpoints (Phase 9)

### 1. Moderation Listings Queue
- **Method:** `GET`
- **Path:** `/api/v1/admin/listings?status=PENDING_REVIEW|PUBLISHED|REJECTED|PAUSED|ALL&search=...`
- **Auth Required:** Yes (`MODERATOR` or `ADMIN`)
- **Response (200 OK):** Returns paginated list of properties with full address, features, media, RERA credentials, and moderation reviews history.

### 2. Record Moderation Decision
- **Method:** `POST`
- **Path:** `/api/v1/admin/listings/:id/review`
- **Auth Required:** Yes (`MODERATOR` or `ADMIN`)
- **Request Body:**
```json
{
  "decision": "APPROVED | CHANGES_REQUESTED | REJECTED | PAUSED",
  "reason": "Mandatory reasoned explanation (at least 5 characters).",
  "notes": "Optional internal moderator notes."
}
```
- **Response (200 OK):** Updates property status, creates `ModerationReview` record, appends immutable `AuditLog` entry, and dispatches notification to listing owner.

### 3. Submit Listing Abuse Report
- **Method:** `POST`
- **Path:** `/api/v1/properties/:id/report`
- **Auth Required:** No (Optional authenticated session)
- **Request Body:**
```json
{
  "reasonCategory": "PRICE_MISMATCH | UNAUTHORIZED_BROKER | ALREADY_SOLD | RERA_FRAUD | SPAM | OTHER",
  "description": "Details regarding the violation."
}
```
- **Response (201 Created):** Creates report record and appends `AuditLog` entry.

### 4. Abuse Reports Desk
- **Method:** `GET`
- **Path:** `/api/v1/admin/reports?resolved=true|false`
- **Auth Required:** Yes (`MODERATOR` or `ADMIN`)
- **Response (200 OK):** Returns list of reported listings, category, description, and reporter.

### 5. Resolve Abuse Report
- **Method:** `PATCH`
- **Path:** `/api/v1/admin/reports/:id/resolve`
- **Auth Required:** Yes (`MODERATOR` or `ADMIN`)
- **Request Body:** `{ "resolved": true, "notes": "Resolution notes" }`
- **Response (200 OK):** Updates report resolution state and logs to audit trail.

### 6. Append-Only Audit Trail
- **Method:** `GET`
- **Path:** `/api/v1/admin/audit-logs?limit=50&entityType=...&action=...`
- **Auth Required:** Yes (`MODERATOR` or `ADMIN`)
- **Response (200 OK):** Returns immutable historical ledger of all moderation actions and report resolutions.

---

## Security Specifications
- **Cookie Name:** `bp_session`
- **Cookie Attributes:** `HttpOnly`, `SameSite=Lax`, `Path=/`, `MaxAge=7 days`, `Secure=true` (in production).
- **Session Tokens:** 32-byte cryptographically random hex strings. Stored in DB strictly as SHA-256 digests (`tokenHash`). Raw tokens are never logged or persisted.
- **Passwords:** Salted and hashed using `bcrypt` (10 rounds). `passwordHash` is never included in user DTOs/serializers.


