const crypto = require('node:crypto');
const prisma = require('../../db/client');
const { PropertyStatus } = require('../../constants/enums');
const { AppError } = require('../../middleware/error-handler');

function generateSlug(title) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
}

class PropertiesService {
  async searchProperties(filters) {
    const {
      purpose,
      categoryList,
      source,
      city,
      locality,
      pincode,
      q,
      minPrice,
      maxPrice,
      bedrooms,
      hasRera,
      sort,
      page,
      limit,
    } = filters;

    const where = {
      status: PropertyStatus.PUBLISHED,
    };

    if (purpose) where.purpose = purpose;
    if (categoryList && categoryList.length > 0) where.category = { in: categoryList };
    if (source) where.source = source;

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    if (bedrooms !== undefined) {
      where.features = {
        bedrooms: { gte: bedrooms },
      };
    }

    if (hasRera) {
      where.reraReference = {
        isNot: null,
      };
    }

    // Address filters
    const addressFilter = {};
    if (city) addressFilter.city = { contains: city };
    if (locality) addressFilter.locality = { contains: locality };
    if (pincode) addressFilter.pincode = pincode;
    if (Object.keys(addressFilter).length > 0) where.address = addressFilter;

    // Keyword search
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { address: { locality: { contains: q } } },
        { address: { city: { contains: q } } },
      ];
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (sort === 'price_desc') {
      orderBy = { price: 'desc' };
    }

    const skip = (page - 1) * limit;

    const [total, properties] = await prisma.$transaction([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          address: true,
          features: true,
          media: {
            orderBy: { displayOrder: 'asc' },
          },
          reraReference: true,
          owner: {
            include: { profile: true },
          },
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return {
      properties,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getPropertyBySlug(slug) {
    if (!slug) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Property slug is required.');
    }

    const property = await prisma.property.findUnique({
      where: { slug },
      include: {
        address: true,
        features: true,
        media: {
          orderBy: { displayOrder: 'asc' },
        },
        amenities: {
          include: { amenity: true },
        },
        reraReference: true,
        owner: {
          include: { profile: true },
        },
      },
    });

    if (!property || property.status !== PropertyStatus.PUBLISHED) {
      throw new AppError(404, 'NOT_FOUND', 'The requested property could not be found or is no longer active.');
    }

    // Increment views asynchronously
    prisma.property
      .update({
        where: { id: property.id },
        data: { viewsCount: { increment: 1 } },
      })
      .catch(() => {});

    return property;
  }

  /**
   * Creates a new property draft for an authenticated user.
   */
  async createProperty(ownerId, data) {
    const slug = generateSlug(data.title);

    const property = await prisma.property.create({
      data: {
        slug,
        title: data.title,
        description: data.description,
        purpose: data.purpose,
        category: data.category,
        source: data.source || 'OWNER',
        status: PropertyStatus.DRAFT,
        price: data.price,
        priceNegotiable: data.priceNegotiable,
        maintenanceCharges: data.maintenanceCharges,
        builtUpArea: data.builtUpArea,
        carpetArea: data.carpetArea,
        plotArea: data.plotArea,
        areaUnit: data.areaUnit,
        landProofType: data.landProofType || 'PATTA',
        landProofNumber: data.landProofNumber || null,
        registeredOwnerName: data.registeredOwnerName || null,
        ownerId,
        address: {
          create: data.address,
        },
        features: data.features
          ? {
              create: data.features,
            }
          : undefined,
        reraReference: data.rera
          ? {
              create: data.rera,
            }
          : undefined,
      },
      include: {
        address: true,
        features: true,
        reraReference: true,
        media: true,
      },
    });

    return property;
  }

  /**
   * Submits a draft property for review, transitioning it to PENDING_REVIEW.
   */
  async submitProperty(ownerId, propertyId) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: { address: true },
    });

    if (!property) {
      throw new AppError(404, 'NOT_FOUND', 'Property not found.');
    }

    if (property.ownerId !== ownerId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not own this property.');
    }

    if (property.status === PropertyStatus.PUBLISHED) {
      throw new AppError(400, 'BAD_REQUEST', 'This property is already published.');
    }

    // Authoritative completeness check
    if (!property.title || !property.description || Number(property.price) <= 0 || !property.address) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Cannot submit incomplete property. Please fill all required fields.');
    }

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: { status: PropertyStatus.PENDING_REVIEW },
      include: { address: true, features: true, reraReference: true },
    });

    return updated;
  }

  /**
   * Toggles pause/publish status on an owned property.
   */
  async togglePauseProperty(ownerId, propertyId) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new AppError(404, 'NOT_FOUND', 'Property not found.');
    }

    if (property.ownerId !== ownerId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not own this property.');
    }

    let nextStatus = PropertyStatus.PAUSED;
    if (property.status === PropertyStatus.PAUSED) {
      nextStatus = PropertyStatus.PUBLISHED;
    } else if (property.status !== PropertyStatus.PUBLISHED) {
      throw new AppError(400, 'BAD_REQUEST', 'Only published or paused listings can be toggled.');
    }

    return prisma.property.update({
      where: { id: propertyId },
      data: { status: nextStatus },
      include: { address: true, features: true },
    });
  }

  /**
   * Retrieves all properties owned by a specific user across all statuses.
   */
  async getOwnerProperties(ownerId) {
    return prisma.property.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      include: {
        address: true,
        features: true,
        media: { take: 1 },
        reraReference: true,
      },
    });
  }

  /**
   * Retrieves verified Land Owner Contact info for an authenticated buyer,
   * logs contact access audit event, and dispatches a notification to the owner.
   */
  async getOwnerContact(propertyId, buyerUser) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        owner: {
          include: { profile: true },
        },
      },
    });

    if (!property) {
      throw new AppError(404, 'NOT_FOUND', 'Property not found.');
    }

    if (!property.owner) {
      throw new AppError(404, 'NOT_FOUND', 'Land owner contact details not found.');
    }

    // Record Contact Access Log
    await prisma.contactAccessLog
      .create({
        data: {
          propertyId: property.id,
          buyerId: buyerUser.id,
          ownerId: property.ownerId,
          phone: buyerUser.phone || '',
        },
      })
      .catch(() => {});

    // Notify owner
    const buyerName = buyerUser.profile?.displayName || buyerUser.phone || 'A verified buyer';
    await prisma.notification
      .create({
        data: {
          userId: property.ownerId,
          title: 'Land Contact Details Viewed',
          message: `${buyerName} unlocked and viewed your contact details for "${property.title}".`,
          type: 'CONTACT_VIEW',
          link: '/dashboard/properties',
        },
      })
      .catch(() => {});

    return {
      ownerName: property.owner.profile?.displayName || 'Land Owner',
      phone: property.owner.phone || '+91 98765 43210',
      email: property.owner.email,
      companyName: property.owner.profile?.companyName || null,
      city: property.owner.profile?.city || null,
      unlocked: true,
    };
  }
}

module.exports = new PropertiesService();
