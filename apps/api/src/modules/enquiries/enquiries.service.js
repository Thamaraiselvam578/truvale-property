// Enquiries Service
const prisma = require('../../db/client');
const { AppError } = require('../../middleware/error-handler');
const { PropertyStatus } = require('../../constants/enums');
const notificationsService = require('../notifications/notifications.service');

async function createEnquiry(propertyId, data, user = null) {
  // 1. Verify property exists and is published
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

  if (!property || property.status !== PropertyStatus.PUBLISHED) {
    throw new AppError(404, 'NOT_FOUND', 'The requested property is not available for enquiries.');
  }

  // 2. Prevent duplicate spam: Check if an enquiry from same email or phone exists in the past 1 hour
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentDuplicate = await prisma.enquiry.findFirst({
    where: {
      propertyId,
      createdAt: { gte: oneHourAgo },
      OR: [
        { email: data.email },
        { phone: data.phone },
      ],
    },
  });

  if (recentDuplicate) {
    throw new AppError(
      409,
      'CONFLICT',
      'You have already submitted an enquiry for this property recently. The owner has been notified and will reach out shortly.'
    );
  }

  // 3. Create enquiry and increment counter in a transaction
  const buyerId = user ? user.id : null;

  const [enquiry] = await prisma.$transaction([
    prisma.enquiry.create({
      data: {
        propertyId,
        buyerId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
        consentGiven: data.consentGiven,
        status: 'NEW',
      },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            purpose: true,
            category: true,
          },
        },
      },
    }),
    prisma.property.update({
      where: { id: propertyId },
      data: { enquiriesCount: { increment: 1 } },
    }),
  ]);

  // 4. Notify owner asynchronously
  if (property.ownerId) {
    await notificationsService.createNotification({
      userId: property.ownerId,
      title: 'New Property Lead',
      message: `${data.name} (+91 ${data.phone}) submitted an enquiry for "${property.title}".`,
      type: 'ENQUIRY',
      link: '/dashboard/enquiries',
    }).catch((err) => {
      console.error('Failed to create enquiry notification:', err.message);
    });
  }

  return enquiry;
}

async function getReceivedEnquiries(ownerId) {
  return prisma.enquiry.findMany({
    where: {
      property: {
        ownerId,
      },
    },
    include: {
      property: {
        select: {
          id: true,
          title: true,
          slug: true,
          price: true,
          purpose: true,
          category: true,
          address: {
            select: {
              city: true,
              locality: true,
            },
          },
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
    orderBy: { createdAt: 'desc' },
  });
}

async function getSentEnquiries(userId, userEmail = null) {
  const orConditions = [{ buyerId: userId }];
  if (userEmail) {
    orConditions.push({ email: userEmail });
  }

  return prisma.enquiry.findMany({
    where: {
      OR: orConditions,
    },
    include: {
      property: {
        select: {
          id: true,
          title: true,
          slug: true,
          price: true,
          purpose: true,
          category: true,
          address: {
            select: {
              city: true,
              locality: true,
            },
          },
          media: {
            where: { isCover: true },
            take: 1,
            select: { url: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

async function updateEnquiryStatus(enquiryId, status, ownerId) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id: enquiryId },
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

  if (!enquiry) {
    throw new AppError(404, 'NOT_FOUND', 'Enquiry record not found.');
  }

  if (enquiry.property.ownerId !== ownerId) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to manage this enquiry.');
  }

  const updated = await prisma.enquiry.update({
    where: { id: enquiryId },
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

  return updated;
}

module.exports = {
  createEnquiry,
  getReceivedEnquiries,
  getSentEnquiries,
  updateEnquiryStatus,
};
