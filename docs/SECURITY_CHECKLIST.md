# Security & Privacy Checklist

Bharat Property — India-First Property Discovery, Listing, Comparison & Enquiry Platform.

---

## 1. Authentication & Session Security

- [x] **Secure Password Hashing:** Passwords hashed with bcrypt using a salt round cost factor of 10. Raw passwords are never persisted.
- [x] **High-Entropy Tokens:** Session tokens generated with `crypto.randomBytes(32).toString('hex')` (256-bit entropy).
- [x] **Cryptographic Hash at Rest:** Only SHA-256 hashes of session tokens are persisted in the database; raw tokens never stored.
- [x] **HTTP-Only, Secure Cookies:** Session cookies configured with `httpOnly: true`, `sameSite: 'lax'`, and `secure: process.env.NODE_ENV === 'production'`.
- [x] **Absolute Expiration:** Sessions carry a strict 7-day TTL with database-enforced expiration check on every authenticated request.
- [x] **Clean Logout:** Token invalidated immediately in the database upon logout and cookie cleared with zero maxAge.

---

## 2. Authorization, Access Control & IDOR Prevention

- [x] **Server-Side Enforcement:** Every sensitive route enforces role authorization on the server via `authenticateToken` and `requireRole(...)`.
- [x] **Owner Record Scoping:** Users can only modify or delete listings, visits, or enquiries they own. IDOR attacks return 403 `FORBIDDEN`.
- [x] **Role Privilege Isolation:**
  - `BUYER_TENANT`: Restricted from creating properties, reviewing listings, or accessing admin tools.
  - `OWNER`: Cannot self-approve listings or access moderator/audit logs.
  - `MODERATOR`: Can approve/reject listings and resolve reports; cannot modify system administrative roles.
  - `ADMIN`: Elevated access with mandatory append-only audit logging for all changes.

---

## 3. Data Protection & Privacy (DPDP Compliance)

- [x] **Address Privacy Shielding:** Exact street address line (`addressLine`) and landmark are shielded for unauthenticated public visitors; only city, locality, and state are exposed unless `showExactLocation` is explicitly granted.
- [x] **Explicit Consent Check:** Enquiry submissions require explicit buyer consent (`consentGiven: true`) before contact details can be shared with listing owners.
- [x] **Anti-Spam & Rate Limiting:**
  - Duplicate enquiry submissions from the same phone number within 1 hour are rejected with 409 `CONFLICT`.
  - Double-booking site visits for confirmed slots is rejected with transactional conflict detection.
  - Global API rate limiting configured via `express-rate-limit`.

---

## 4. Input Validation & Injection Defenses

- [x] **Strict Input Validation:** Joi-based validation schemas for registration, listing creation, search queries, enquiries, visit requests, and moderation reviews.
- [x] **SQL / Query Injection Defense:** All queries utilize Prisma ORM with parameterized queries and prepared statements.
- [x] **XSS & Content Security:** Helmet security headers mounted on Express server; Next.js automatic React escaping in web views.
- [x] **CORS Origin Restriction:** CORS configured with explicit allowed origins (`CORS_ORIGIN`); wildcards prohibited in production.

---

## 5. Audit Trail & Accountability

- [x] **Immutable Audit Log:** `AuditLog` table records actor ID, action (`LISTING_APPROVED`, `LISTING_REJECTED`, `REPORT_RESOLVED`), entity type, IP address, and JSON metadata.
- [x] **Reasoned Explanations:** Moderation reviews and report resolutions strictly mandate reasoned text explanations (minimum 5 characters).
- [x] **No Hard Deletes for Audited Content:** Critical review trails and moderation decisions are preserved permanently for forensic inspection.
