// Domain Enums and Allowed Values
// Synchronized with Bharat Property Master Plan & Data Model

const UserRole = Object.freeze({
  GUEST: 'GUEST',
  BUYER_TENANT: 'BUYER_TENANT',
  OWNER: 'OWNER',
  AGENT: 'AGENT',
  BUILDER: 'BUILDER',
  MODERATOR: 'MODERATOR',
  ADMIN: 'ADMIN',
});

const UserStatus = Object.freeze({
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  DEACTIVATED: 'DEACTIVATED',
});

const PropertyPurpose = Object.freeze({
  SALE: 'SALE',
  RENT: 'RENT',
  LEASE: 'LEASE',
  RESALE: 'RESALE',
  NEW_PROJECT: 'NEW_PROJECT',
});

const PropertyCategory = Object.freeze({
  APARTMENT: 'APARTMENT',
  INDEPENDENT_HOUSE: 'INDEPENDENT_HOUSE',
  VILLA: 'VILLA',
  BUILDER_FLOOR: 'BUILDER_FLOOR',
  FARMHOUSE: 'FARMHOUSE',
  PLOT_RESIDENTIAL: 'PLOT_RESIDENTIAL',
  PLOT_COMMERCIAL: 'PLOT_COMMERCIAL',
  LAND_AGRICULTURAL: 'LAND_AGRICULTURAL',
  LAND_INDUSTRIAL: 'LAND_INDUSTRIAL',
  OFFICE: 'OFFICE',
  SHOP: 'SHOP',
  SHOWROOM: 'SHOWROOM',
  WAREHOUSE: 'WAREHOUSE',
  OTHER: 'OTHER',
});

const PropertySource = Object.freeze({
  OWNER: 'OWNER',
  AGENT: 'AGENT',
  BUILDER: 'BUILDER',
});

const PropertyStatus = Object.freeze({
  DRAFT: 'DRAFT',
  PENDING_REVIEW: 'PENDING_REVIEW',
  PUBLISHED: 'PUBLISHED',
  REJECTED: 'REJECTED',
  PAUSED: 'PAUSED',
  ARCHIVED: 'ARCHIVED',
});

const AreaUnit = Object.freeze({
  SQ_FT: 'SQ_FT',
  SQ_M: 'SQ_M',
  SQ_YD: 'SQ_YD',
  ACRE: 'ACRE',
  CENT: 'CENT',
  GUNTHA: 'GUNTHA',
  HECTARE: 'HECTARE',
  GROUND: 'GROUND',
  OTHER: 'OTHER',
});

const ContactVisibility = Object.freeze({
  PUBLIC: 'PUBLIC',
  REGISTERED_ONLY: 'REGISTERED_ONLY',
  UPON_ENQUIRY: 'UPON_ENQUIRY',
});

const FurnishingStatus = Object.freeze({
  UNFURNISHED: 'UNFURNISHED',
  SEMI_FURNISHED: 'SEMI_FURNISHED',
  FULLY_FURNISHED: 'FULLY_FURNISHED',
});

const FacingDirection = Object.freeze({
  NORTH: 'NORTH',
  SOUTH: 'SOUTH',
  EAST: 'EAST',
  WEST: 'WEST',
  NORTH_EAST: 'NORTH_EAST',
  NORTH_WEST: 'NORTH_WEST',
  SOUTH_EAST: 'SOUTH_EAST',
  SOUTH_WEST: 'SOUTH_WEST',
});

const PossessionStatus = Object.freeze({
  READY_TO_MOVE: 'READY_TO_MOVE',
  UNDER_CONSTRUCTION: 'UNDER_CONSTRUCTION',
});

const MediaType = Object.freeze({
  IMAGE: 'IMAGE',
  VIDEO: 'VIDEO',
  FLOOR_PLAN: 'FLOOR_PLAN',
});

const EnquiryStatus = Object.freeze({
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  VISIT_SCHEDULED: 'VISIT_SCHEDULED',
  CLOSED: 'CLOSED',
  SPAM: 'SPAM',
});

const VisitStatus = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  DECLINED: 'DECLINED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
});

const ModerationDecision = Object.freeze({
  APPROVED: 'APPROVED',
  CHANGES_REQUESTED: 'CHANGES_REQUESTED',
  REJECTED: 'REJECTED',
  PAUSED: 'PAUSED',
});

const NotificationType = Object.freeze({
  INFO: 'INFO',
  ENQUIRY: 'ENQUIRY',
  VISIT: 'VISIT',
  LISTING: 'LISTING',
  SYSTEM: 'SYSTEM',
});

const ReportReason = Object.freeze({
  PRICE_MISMATCH: 'PRICE_MISMATCH',
  UNAUTHORIZED_BROKER: 'UNAUTHORIZED_BROKER',
  ALREADY_SOLD: 'ALREADY_SOLD',
  RERA_FRAUD: 'RERA_FRAUD',
  SPAM: 'SPAM',
  OTHER: 'OTHER',
});

module.exports = {
  UserRole,
  UserStatus,
  PropertyPurpose,
  PropertyCategory,
  PropertySource,
  PropertyStatus,
  AreaUnit,
  ContactVisibility,
  FurnishingStatus,
  FacingDirection,
  PossessionStatus,
  MediaType,
  EnquiryStatus,
  VisitStatus,
  ModerationDecision,
  NotificationType,
  ReportReason,
};

