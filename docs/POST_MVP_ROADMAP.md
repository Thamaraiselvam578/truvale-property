# Post-MVP Roadmap & Strategic Evolution

Bharat Property — India-First Property Discovery, Listing, Comparison & Enquiry Platform.

---

## Evaluation Framework

Every post-MVP initiative is evaluated across five mandatory governance criteria before scheduling:
1. **User Value:** Direct benefit to buyers, tenants, or verified property owners.
2. **Source & Legal Dependencies:** Government APIs, state portal terms, regulatory approvals.
3. **Privacy & Security Risks:** DPDP Act 2023 compliance, PII exposure surface, third-party data sharing.
4. **Effort Estimate:** T-shirt sizing (S: 1-2 weeks, M: 3-4 weeks, L: 6-8 weeks, XL: 8+ weeks).
5. **Acceptance Criteria:** Quantifiable criteria for production deployment.

---

## 1. Automated State RERA Registry Verification

- **Priority:** High (Q1 Post-MVP)
- **User Value:** Eliminates fraudulent projects and duplicate listings by validating registration numbers directly against official state portals.
- **Source & Legal Dependencies:**
  - MahaRERA (Maharashtra), K-RERA (Karnataka), UP-RERA (Uttar Pradesh), TNRERA (Tamil Nadu).
  - Web service APIs or official portal scraper where authorized under public data disclosure clauses.
- **Privacy & Security Risks:** Low; public registry data only. Strict rate limiting required to avoid state portal IP blocking.
- **Effort Estimate:** M (3-4 weeks)
- **Acceptance Criteria:**
  - Given a valid RERA number, platform fetches developer name, approved completion date, and litigations count within 3 seconds.
  - Verification badge dynamically updates to `RERA_VERIFIED` with link to official certificate.
  - Manual moderation fallback queue automatically created if state portal times out.

---

## 2. State Land-Record Portal Direct Deep-Links

- **Priority:** High (Q1 Post-MVP)
- **User Value:** Empowers buyers to verify land titles, survey numbers, and ownership Khata directly on state land portals before scheduling site visits.
- **Source & Legal Dependencies:**
  - Bhoomi / Kaveri Online (Karnataka), Bhulekh (Uttar Pradesh), MeeBhoomi (Andhra Pradesh), Dharani (Telangana), Mahabhulekh (Maharashtra).
- **Privacy & Security Risks:**
  - Medium: Land survey numbers and plot coordinates are sensitive. Platform provides pre-filled deep links to official government portals without storing complete encumbrance certificates locally.
- **Effort Estimate:** S (2 weeks)
- **Acceptance Criteria:**
  - Property detail page displays official portal banner tailored to property state/district.
  - Deep-link directs buyer to the exact district/taluk/village record search page with guidance tooltip on required documents (e.g. Khata Extract, RTC/Pahani).

---

## 3. State Stamp Duty, Registration & EMI Calculator

- **Priority:** Medium (Q2 Post-MVP)
- **User Value:** Prevents unexpected post-deal costs by calculating exact government stamp duty, registration charges, cess, and monthly loan EMIs.
- **Source & Legal Dependencies:**
  - State revenue department circle rates and current stamp duty schedules (e.g., female concession in Delhi/Haryana, urban local body cess in Karnataka).
- **Privacy & Security Risks:** None (fully client-side calculations).
- **Effort Estimate:** S (1-2 weeks)
- **Acceptance Criteria:**
  - Calculator accounts for state-specific gender exemptions and rural vs urban municipality surcharges.
  - Generates downloadable cost breakdown PDF itemizing property price, stamp duty, registration fees, maintenance deposits, and estimated EMI.

---

## 4. Indic Multilingual Localization

- **Priority:** High (Q2 Post-MVP)
- **User Value:** Expands platform accessibility to Tier-2/Tier-3 city consumers and regional language owners.
- **Source & Legal Dependencies:**
  - Translations verified by certified domain translators for Hindi (हिंदी), Kannada (ಕನ್ನಡ), Tamil (தமிழ்), Telugu (తెలుగు), and Marathi (मराठी).
- **Privacy & Security Risks:** None.
- **Effort Estimate:** M (3-4 weeks)
- **Acceptance Criteria:**
  - Seamless language toggle in header preserving active search filters and page state.
  - Regional area units natively localized (e.g., Ground in Tamil Nadu, Guntha in Karnataka/Maharashtra, Bigha in North India).
  - Next.js dynamic routing localized sub-paths or header-based language resolution.

---

## 5. WhatsApp Business Instant Notifications & Alert Engine

- **Priority:** Medium (Q2 Post-MVP)
- **User Value:** Real-time updates for owners on new buyer leads and for buyers on visit confirmations, matching Indian communication habits.
- **Source & Legal Dependencies:**
  - Meta WhatsApp Business Cloud API provider (Gupshup / Twilio / Kaleyra) with approved message templates.
- **Privacy & Security Risks:**
  - High: DPDP compliance requires explicit opt-in checkbox during registration/enquiry. Strict opt-out mechanism ("STOP" command) must be processed immediately.
- **Effort Estimate:** M (3 weeks)
- **Acceptance Criteria:**
  - Opt-in consent recorded with timestamp in database.
  - Owner receives WhatsApp message within 5 seconds of lead submission with sanitized buyer name and enquiry summary.
  - Zero unsolicited marketing messages without separate opt-in.

---

## 6. Token Advance Escrow & Verified Seller Badge Payments

- **Priority:** Low (Q3 Post-MVP)
- **User Value:** Enables serious buyers to lock properties with refundable token advances held in regulated escrow accounts.
- **Source & Legal Dependencies:**
  - RBI-licensed Payment Aggregator (Razorpay / Cashfree) and ICICI/HDFC Escrow partner bank agreement.
- **Privacy & Security Risks:**
  - Very High: PCI-DSS compliance, KYC collection, financial dispute handling, refund SLA enforcement.
- **Effort Estimate:** XL (8+ weeks)
- **Acceptance Criteria:**
  - Escrow agreements executed with partner bank before launching payments.
  - Instant automated refund back to source account if owner declines or fails to produce clear title within inspection period.
  - Full immutable financial audit logging separate from application logs.
