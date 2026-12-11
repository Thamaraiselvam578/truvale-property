// Moderation & Trust Service
const prisma = require('../../db/client');
const { AppError } = require('../../middleware/error-handler');
const { ModerationDecision, PropertyStatus } = require('../../constants/enums');
const notificationsService = require('../notifications/notifications.service');

async function reviewListing(propertyId, moderatorId, data, ipAddress = null) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      ownerId: true,
    },
  });

  if (!property) {
    throw new AppError(404, 'NOT_FOUND', 'Property not found.');
  }

  let nextStatus;
  switch (data.decision) {
    case ModerationDecision.APPROVED:
      nextStatus = PropertyStatus.PUBLISHED;
      break;
    case ModerationDecision.CHANGES_REQUESTED:
      nextStatus = PropertyStatus.DRAFT;
      break;
    case ModerationDecision.REJECTED:
      nextStatus = PropertyStatus.REJECTED;
      break;
    case ModerationDecision.PAUSED:
      nextStatus = PropertyStatus.PAUSED;
      break;
    default:
      nextStatus = property.status;
  }

  // Execute review, status change, and append-only audit log in a transaction
  const [review, updatedProperty] = await prisma.$transaction([
    prisma.moderationReview.create({
      data: {
        propertyId,
        moderatorId,
        decision: data.decision,
        reason: data.reason,
        notes: data.notes,
      },
      include: {
        moderator: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
              },
            },
          },
        },
      },
    }),
    prisma.property.update({
      where: { id: propertyId },
      data: {
        status: nextStatus,
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: moderatorId,
        action: 'PROPERTY_MODERATION',
        entityType: 'PROPERTY',
        entityId: propertyId,
        ipAddress,
        metadataJson: JSON.stringify({
          previousStatus: property.status,
          nextStatus,
          decision: data.decision,
          reason: data.reason,
          notes: data.notes,
        }),
      },
    }),
  ]);

  // Dispatch notification to listing owner
  if (property.ownerId) {
    await notificationsService.createNotification({
      userId: property.ownerId,
      title: `Listing Moderation: ${data.decision}`,
      message: `Your property "${property.title}" has been reviewed. Decision: ${data.decision}. Reason: ${data.reason}`,
      type: 'LISTING',
      link: `/dashboard/properties`,
    }).catch((err) => {
      console.error('Failed to notify owner of moderation decision:', err.message);
    });
  }

  return { review, property: updatedProperty };
}

async function getAdminListings({ status, search, page = 1, limit = 20 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * take;

  const where = {};
  if (status && status !== 'ALL') {
    where.status = status;
  }

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { title: { contains: term } },
      { address: { city: { contains: term } } },
      { address: { locality: { contains: term } } },
      { landProofNumber: { contains: term } },
      { registeredOwnerName: { contains: term } },
      { reraReference: { registrationNumber: { contains: term } } },
    ];
  }

  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        address: true,
        features: true,
        media: {
          orderBy: { displayOrder: 'asc' },
        },
        reraReference: true,
        owner: {
          select: {
            id: true,
            email: true,
            role: true,
            profile: {
              select: {
                displayName: true,
                companyName: true,
              },
            },
          },
        },
        moderationReviews: {
          orderBy: { createdAt: 'desc' },
          take: 3,
          include: {
            moderator: {
              select: {
                id: true,
                profile: {
                  select: {
                    displayName: true,
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.property.count({ where }),
  ]);

  return {
    properties: properties.map((p) => ({
      ...p,
      price: Number(p.price),
      builtUpArea: p.builtUpArea ? Number(p.builtUpArea) : null,
      carpetArea: p.carpetArea ? Number(p.carpetArea) : null,
      plotArea: p.plotArea ? Number(p.plotArea) : null,
    })),
    total,
    page: pageNum,
    limit: take,
    totalPages: Math.ceil(total / take) || 1,
  };
}

async function getListingDetailForAdmin(propertyId) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    include: {
      address: true,
      features: true,
      media: {
        orderBy: { displayOrder: 'asc' },
      },
      reraReference: true,
      owner: {
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          profile: true,
        },
      },
      moderationReviews: {
        orderBy: { createdAt: 'desc' },
        include: {
          moderator: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  displayName: true,
                },
              },
            },
          },
        },
      },
      reports: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!property) {
    throw new AppError(404, 'NOT_FOUND', 'Property not found.');
  }

  return {
    ...property,
    price: Number(property.price),
    builtUpArea: property.builtUpArea ? Number(property.builtUpArea) : null,
    carpetArea: property.carpetArea ? Number(property.carpetArea) : null,
    plotArea: property.plotArea ? Number(property.plotArea) : null,
  };
}

async function submitReport(propertyId, reporterId, data, ipAddress = null) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true, title: true },
  });

  if (!property) {
    throw new AppError(404, 'NOT_FOUND', 'Property not found.');
  }

  const [report] = await prisma.$transaction([
    prisma.report.create({
      data: {
        propertyId,
        reporterId,
        reasonCategory: data.reasonCategory,
        description: data.description,
        resolved: false,
      },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: reporterId,
        action: 'REPORT_FILED',
        entityType: 'PROPERTY',
        entityId: propertyId,
        ipAddress,
        metadataJson: JSON.stringify({
          reasonCategory: data.reasonCategory,
          description: data.description,
        }),
      },
    }),
  ]);

  return report;
}

async function getReports({ resolved, page = 1, limit = 50 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * take;

  const where = {};
  if (resolved !== undefined && resolved !== null && resolved !== '') {
    where.resolved = resolved === 'true' || resolved === true;
  }

  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            owner: {
              select: {
                id: true,
                email: true,
                profile: {
                  select: {
                    displayName: true,
                  },
                },
              },
            },
          },
        },
        reporter: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
              },
            },
          },
        },
      },
    }),
    prisma.report.count({ where }),
  ]);

  return { reports, total };
}

async function resolveReport(reportId, moderatorId, data, ipAddress = null) {
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: {
      property: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  if (!report) {
    throw new AppError(404, 'NOT_FOUND', 'Report record not found.');
  }

  const [updatedReport] = await prisma.$transaction([
    prisma.report.update({
      where: { id: reportId },
      data: {
        resolved: data.resolved,
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: moderatorId,
        action: 'REPORT_RESOLVED',
        entityType: 'REPORT',
        entityId: reportId,
        ipAddress,
        metadataJson: JSON.stringify({
          resolved: data.resolved,
          notes: data.notes,
        }),
      },
    }),
  ]);

  return updatedReport;
}

async function getAuditLogs({ limit = 50, entityType, action }) {
  const where = {};
  if (entityType) where.entityType = entityType;
  if (action) where.action = action;

  const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const [auditLogs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            profile: {
              select: {
                displayName: true,
              },
            },
          },
        },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { auditLogs, total };
}

module.exports = {
  reviewListing,
  getAdminListings,
  getListingDetailForAdmin,
  submitReport,
  getReports,
  resolveReport,
  getAuditLogs,
};
