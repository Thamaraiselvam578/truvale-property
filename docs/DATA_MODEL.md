# Data Model & Entity Relationship Document

## 1. Overview
The Bharat Property data model is designed specifically for the Indian real estate market, capturing diverse property categories (Apartments, Independent Houses, Villas, Plots/Agricultural/Commercial Land, Commercial Spaces), varied listing purposes (Sale, Rent, Lease, Resale, New Project), and accurate Indian localization (INR pricing stored as `Decimal`, Indian area units, State/District/Taluk/City/Locality/Village/Pincode hierarchy, RERA references, and audit-backed verification claims).

## 2. Core Entities

### 2.1 Identity & Access
- **User**: Core user account (`id`, `email`, `phone`, `passwordHash`, `role`, `status`, `createdAt`, `updatedAt`). Roles: `GUEST`, `BUYER_TENANT`, `OWNER`, `AGENT`, `BUILDER`, `MODERATOR`, `ADMIN`.
- **UserProfile**: Personal or business profile (`displayName`, `avatarUrl`, `companyName`, `reraNumber`, `city`, `state`).
- **Session**: Secure cookie-backed user sessions (`tokenHash`, `expiresAt`, `ipAddress`, `userAgent`).
- **PasswordResetToken**: Single-use expiring token (`tokenHash`, `expiresAt`).
- **EmailVerificationToken**: Single-use email verification (`tokenHash`, `expiresAt`).

### 2.2 Property Domain
- **Property**: The primary listing entity.
  - `id`: CUID / UUID string
  - `title`, `slug` (deterministic, indexed, unique)
  - `description`
  - `purpose`: `SALE`, `RENT`, `LEASE`, `RESALE`, `NEW_PROJECT`
  - `category`: `APARTMENT`, `INDEPENDENT_HOUSE`, `VILLA`, `BUILDER_FLOOR`, `FARMHOUSE`, `PLOT_RESIDENTIAL`, `PLOT_COMMERCIAL`, `LAND_AGRICULTURAL`, `LAND_INDUSTRIAL`, `OFFICE`, `SHOP`, `SHOWROOM`, `WAREHOUSE`, `OTHER`
  - `source`: `OWNER`, `AGENT`, `BUILDER`
  - `status`: `DRAFT`, `PENDING_REVIEW`, `PUBLISHED`, `REJECTED`, `PAUSED`, `ARCHIVED`
  - `price`: `Decimal(14, 2)` (canonical INR)
  - `priceNegotiable`: `Boolean`
  - `maintenanceCharges`: `Decimal(10, 2)` (optional)
  - `builtUpArea`, `carpetArea`, `plotArea`: `Decimal(10, 2)`
  - `areaUnit`: `SQ_FT`, `SQ_M`, `SQ_YD`, `ACRE`, `CENT`, `GUNTHA`, `HECTARE`, `GROUND`
  - `contactVisibility`: `PUBLIC`, `REGISTERED_ONLY`, `UPON_ENQUIRY`
  - `isDemo`: `Boolean` (default `false` / `true` in seed)
  - `viewsCount`, `enquiriesCount`: `Int`
  - `ownerId`: Foreign key to `User`

- **PropertyAddress**: Indian address detail.
  - `propertyId` (1:1)
  - `state`, `district`, `taluk`, `city`, `locality`, `village`, `pincode`, `landmark`
  - `latitude`, `longitude` (`Decimal(9, 6)`)
  - `showExactLocation`: `Boolean` (defaults to false; locality-level privacy)

- **PropertyFeature**: Residential/Commercial specific attributes.
  - `bedrooms`, `bathrooms`, `balconies`: `Int`
  - `floorNumber`, `totalFloors`: `Int`
  - `furnishing`: `UNFURNISHED`, `SEMI_FURNISHED`, `FULLY_FURNISHED`
  - `facing`: `NORTH`, `SOUTH`, `EAST`, `WEST`, `NORTH_EAST`, `NORTH_WEST`, `SOUTH_EAST`, `SOUTH_WEST`
  - `possessionStatus`: `UNDER_CONSTRUCTION`, `READY_TO_MOVE`
  - `possessionDate`: `DateTime`
  - `ageOfProperty`: `Int`
  - `parkingSpaces`: `Int`
  - `roadWidthFeet`: `Decimal(6, 2)` (especially for plots/houses)
  - `boundaryWall`: `Boolean` (for plots)
  - `cornerPlot`: `Boolean` (for plots)

- **Amenity** & **PropertyAmenity**: Master list and join table for amenities (Gated Community, Power Backup, 24/7 Water, Lift, Swimming Pool, Security/CCTV, Club House, Rainwater Harvesting, etc.).

- **PropertyMedia**: Photos, videos, floor plans.
  - `url`, `thumbnailUrl`, `mediaType` (`IMAGE`, `VIDEO`, `FLOOR_PLAN`)
  - `displayOrder`, `isCover`

- **ReraReference**: Provenance-backed RERA tracking.
  - `propertyId` (1:1)
  - `reraState`, `registrationNumber`
  - `suppliedEvidenceUrl`
  - `verifiedAt`: `DateTime`
  - `verifiedBy`: Foreign key to `User` (Moderator/Admin)
  - `verificationMethod`: `MANUAL_PORTAL_CHECK`, `DOCUMENT_UPLOAD`
  - `verificationNotes`: `String`

### 2.3 Interactions & Operations
- **Enquiry**: Lead submission (`propertyId`, `buyerId` (optional if guest), `name`, `email`, `phone`, `message`, `status` (`NEW`, `CONTACTED`, `VISIT_SCHEDULED`, `CLOSED`, `SPAM`), `consentGiven`).
- **SavedProperty**: Saved/bookmarked listings (`userId`, `propertyId`).
- **SavedSearch**: Persisted search filter criteria with alert preferences.
- **VisitRequest**: Scheduled physical or virtual visits (`propertyId`, `buyerId`, `visitDate`, `timeSlot`, `status` (`PENDING`, `CONFIRMED`, `DECLINED`, `COMPLETED`, `CANCELLED`)).
- **ModerationReview**: Historical decisions on listings (`propertyId`, `moderatorId`, `decision` (`APPROVED`, `CHANGES_REQUESTED`, `REJECTED`, `PAUSED`), `reason`, `notes`).
- **AuditLog**: Append-only audit record (`userId`, `action`, `entityType`, `entityId`, `ipAddress`, `metadataJson`).
- **Report**: Abuse / inaccuracy reporting (`propertyId`, `reporterId`, `reasonCategory`, `description`, `status`).

## 3. Indexing Strategy
- `Property(status, purpose, category)`: Fast category/purpose search.
- `Property(price)`: Range filtering.
- `Property(slug)`: Unique lookup.
- `PropertyAddress(state, city, locality)`: Location-based queries.
- `Property(ownerId)`: User dashboard listings.
