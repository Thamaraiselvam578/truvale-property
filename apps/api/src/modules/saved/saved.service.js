// Saved Properties Service
const prisma = require('../../db/client');
const { AppError } = require('../../middleware/error-handler');

async function saveProperty(userId, propertyId) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true, status: true },
  });

  if (!property) {
    throw new AppError(404, 'NOT_FOUND', 'Property not found.');
  }

  const saved = await prisma.savedProperty.upsert({
    where: {
      userId_propertyId: {
        userId,
        propertyId,
      },
    },
    create: {
      userId,
      propertyId,
    },
    update: {},
  });

  return { saved: true, id: saved.id };
}

async function unsaveProperty(userId, propertyId) {
  await prisma.savedProperty.deleteMany({
    where: {
      userId,
      propertyId,
    },
  });

  return { saved: false };
}

async function getSavedProperties(userId) {
  const savedRecords = await prisma.savedProperty.findMany({
    where: { userId },
    include: {
      property: {
        include: {
          address: true,
          features: true,
          media: {
            orderBy: { displayOrder: 'asc' },
          },
          reraReference: {
            select: {
              reraState: true,
              registrationNumber: true,
            },
          },
          owner: {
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
    orderBy: { createdAt: 'desc' },
  });

  return savedRecords.map((item) => ({
    savedId: item.id,
    savedAt: item.createdAt,
    property: {
      id: item.property.id,
      slug: item.property.slug,
      title: item.property.title,
      description: item.property.description,
      purpose: item.property.purpose,
      category: item.property.category,
      source: item.property.source,
      status: item.property.status,
      price: Number(item.property.price),
      priceNegotiable: item.property.priceNegotiable,
      builtUpArea: item.property.builtUpArea ? Number(item.property.builtUpArea) : null,
      carpetArea: item.property.carpetArea ? Number(item.property.carpetArea) : null,
      plotArea: item.property.plotArea ? Number(item.property.plotArea) : null,
      areaUnit: item.property.areaUnit,
      address: item.property.address,
      features: item.property.features,
      media: item.property.media,
      reraReference: item.property.reraReference,
      owner: {
        displayName: item.property.owner?.profile?.displayName || 'Direct Owner',
      },
    },
  }));
}

module.exports = {
  saveProperty,
  unsaveProperty,
  getSavedProperties,
};
