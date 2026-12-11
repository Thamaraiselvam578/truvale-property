// Visits Service
const prisma = require('../../db/client');
const { AppError } = require('../../middleware/error-handler');
const { PropertyStatus, VisitStatus } = require('../../constants/enums');
const notificationsService = require('../notifications/notifications.service');

function getDateRange(dateObj) {
  const start = new Date(dateObj);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateObj);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

async function createVisitRequest(propertyId, buyerId, data) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: {
      id: true,
      title: true,
      status: true,
      ownerId: true,
    },
  });

  if (!property || property.status !== PropertyStatus.PUBLISHED) {
    throw new AppError(404, 'NOT_FOUND', 'The requested property is not available for visit requests.');
  }

  if (property.ownerId === buyerId) {
    throw new AppError(400, 'VALIDATION_ERROR', 'You cannot schedule a visit on your own property listing.');
  }

  const { start, end } = getDateRange(data.visitDate);

  // Transactional duplicate & conflict prevention
  const visitRequest = await prisma.$transaction(async (tx) => {
    // 1. Check if another visit is already CONFIRMED for this slot
    const existingConfirmed = await tx.visitRequest.findFirst({
      where: {
        propertyId,
        visitDate: {
          gte: start,
          lte: end,
        },
        timeSlot: data.timeSlot,
        status: VisitStatus.CONFIRMED,
      },
    });

    if (existingConfirmed) {
      throw new AppError(
        409,
        'CONFLICT',
        'This time slot has already been booked and confirmed by the owner. Please select a different time or date.'
      );
    }

    // 2. Check if this buyer already has a pending or confirmed visit for this exact slot
    const existingBuyerBooking = await tx.visitRequest.findFirst({
      where: {
        propertyId,
        buyerId,
        visitDate: {
          gte: start,
          lte: end,
        },
        timeSlot: data.timeSlot,
        status: { in: [VisitStatus.PENDING, VisitStatus.CONFIRMED] },
      },
    });

    if (existingBuyerBooking) {
      throw new AppError(
        409,
        'CONFLICT',
        'You have already submitted a visit request for this property at this date and time slot.'
      );
    }

    // 3. Create the visit request
    return tx.visitRequest.create({
      data: {
        propertyId,
        buyerId,
        visitDate: data.visitDate,
        timeSlot: data.timeSlot,
        notes: data.notes,
        status: VisitStatus.PENDING,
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
    });
  });

  // Notify the owner
  if (property.ownerId) {
    const formattedDate = new Date(data.visitDate).toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    await notificationsService.createNotification({
      userId: property.ownerId,
      title: 'New Visit Appointment Request',
      message: `A buyer requested to visit "${property.title}" on ${formattedDate} (${data.timeSlot}).`,
      type: 'VISIT',
      link: '/dashboard/visits',
    }).catch((err) => {
      console.error('Failed to create visit notification for owner:', err.message);
    });
  }

  return visitRequest;
}

async function getUserVisits(userId) {
  const [sent, received] = await Promise.all([
    prisma.visitRequest.findMany({
      where: { buyerId: userId },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            purpose: true,
            address: true,
            media: {
              where: { isCover: true },
              take: 1,
              select: { url: true },
            },
          },
        },
      },
      orderBy: { visitDate: 'asc' },
    }),
    prisma.visitRequest.findMany({
      where: {
        property: {
          ownerId: userId,
        },
      },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            address: true,
          },
        },
        buyer: {
          select: {
            id: true,
            email: true,
            phone: true,
            profile: {
              select: {
                displayName: true,
              },
            },
          },
        },
      },
      orderBy: { visitDate: 'asc' },
    }),
  ]);

  return { sent, received };
}

async function respondToVisit(visitId, ownerId, status) {
  const visit = await prisma.visitRequest.findUnique({
    where: { id: visitId },
    include: {
      property: {
        select: {
          id: true,
          ownerId: true,
          title: true,
        },
      },
    },
  });

  if (!visit) {
    throw new AppError(404, 'NOT_FOUND', 'Visit appointment not found.');
  }

  if (visit.property.ownerId !== ownerId) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to manage this visit request.');
  }

  const { start, end } = getDateRange(visit.visitDate);

  // If confirming, transactional double-booking check
  const updatedVisit = await prisma.$transaction(async (tx) => {
    if (status === VisitStatus.CONFIRMED) {
      const conflictingConfirmed = await tx.visitRequest.findFirst({
        where: {
          id: { not: visitId },
          propertyId: visit.propertyId,
          visitDate: {
            gte: start,
            lte: end,
          },
          timeSlot: visit.timeSlot,
          status: VisitStatus.CONFIRMED,
        },
      });

      if (conflictingConfirmed) {
        throw new AppError(
          409,
          'CONFLICT',
          'Cannot confirm: Another visit request is already confirmed for this date and time slot.'
        );
      }
    }

    return tx.visitRequest.update({
      where: { id: visitId },
      data: { status },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });
  });

  // Notify the buyer
  if (visit.buyerId) {
    const formattedDate = new Date(visit.visitDate).toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    await notificationsService.createNotification({
      userId: visit.buyerId,
      title: `Visit Request ${status}`,
      message: `Your visit for "${visit.property.title}" on ${formattedDate} (${visit.timeSlot}) is now ${status}.`,
      type: 'VISIT',
      link: '/dashboard/visits',
    }).catch((err) => {
      console.error('Failed to create visit response notification:', err.message);
    });
  }

  return updatedVisit;
}

module.exports = {
  createVisitRequest,
  getUserVisits,
  respondToVisit,
};
