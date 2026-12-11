const { AppError } = require('../../middleware/error-handler');
const {
  PropertyPurpose,
  PropertyCategory,
  PropertySource,
  AreaUnit,
  FacingDirection,
  FurnishingStatus,
  PossessionStatus,
} = require('../../constants/enums');

const ALLOWED_SORT_OPTIONS = ['newest', 'price_asc', 'price_desc'];
const PINCODE_REGEX = /^[1-9][0-9]{5}$/;

function validateSearchQuery(query) {
  const errors = [];

  const purpose = query.purpose ? query.purpose.trim().toUpperCase() : undefined;
  const category = query.category ? query.category.trim().toUpperCase() : undefined;
  const source = query.source ? query.source.trim().toUpperCase() : undefined;
  const city = query.city ? query.city.trim() : undefined;
  const locality = query.locality ? query.locality.trim() : undefined;
  const pincode = query.pincode ? query.pincode.trim() : undefined;
  const q = query.q ? query.q.trim() : undefined;
  const sort = query.sort ? query.sort.trim().toLowerCase() : 'newest';

  let minPrice = undefined;
  if (query.minPrice !== undefined && query.minPrice !== '') {
    const parsed = Number(query.minPrice);
    if (isNaN(parsed) || parsed < 0) {
      errors.push({ field: 'minPrice', message: 'minPrice must be a non-negative number.' });
    } else {
      minPrice = parsed;
    }
  }

  let maxPrice = undefined;
  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    const parsed = Number(query.maxPrice);
    if (isNaN(parsed) || parsed < 0) {
      errors.push({ field: 'maxPrice', message: 'maxPrice must be a non-negative number.' });
    } else {
      maxPrice = parsed;
    }
  }

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    errors.push({ field: 'priceRange', message: 'minPrice cannot exceed maxPrice.' });
  }

  let bedrooms = undefined;
  if (query.bedrooms !== undefined && query.bedrooms !== '') {
    const parsed = parseInt(query.bedrooms, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > 10) {
      errors.push({ field: 'bedrooms', message: 'bedrooms must be an integer between 1 and 10.' });
    } else {
      bedrooms = parsed;
    }
  }

  // Purpose validation
  if (purpose && !Object.values(PropertyPurpose).includes(purpose)) {
    errors.push({
      field: 'purpose',
      message: `Invalid purpose. Allowed values: ${Object.values(PropertyPurpose).join(', ')}.`,
    });
  }

  // Category validation (support comma-separated categories)
  const categoryList = category ? category.split(',').map((c) => c.trim()) : [];
  if (categoryList.length > 0) {
    for (const cat of categoryList) {
      if (!Object.values(PropertyCategory).includes(cat)) {
        errors.push({
          field: 'category',
          message: `Invalid category: ${cat}. Allowed values: ${Object.values(PropertyCategory).join(', ')}.`,
        });
        break;
      }
    }
  }

  // Source validation
  if (source && !Object.values(PropertySource).includes(source)) {
    errors.push({
      field: 'source',
      message: `Invalid source. Allowed values: ${Object.values(PropertySource).join(', ')}.`,
    });
  }

  // Sort validation
  if (sort && !ALLOWED_SORT_OPTIONS.includes(sort)) {
    errors.push({
      field: 'sort',
      message: `Invalid sort option. Allowed values: ${ALLOWED_SORT_OPTIONS.join(', ')}.`,
    });
  }

  // Pagination validation
  let page = 1;
  if (query.page !== undefined && query.page !== '') {
    const parsedPage = parseInt(query.page, 10);
    if (isNaN(parsedPage) || parsedPage < 1) {
      errors.push({ field: 'page', message: 'page must be a positive integer.' });
    } else {
      page = parsedPage;
    }
  }

  let limit = 12;
  if (query.limit !== undefined && query.limit !== '') {
    const parsedLimit = parseInt(query.limit, 10);
    if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
      errors.push({ field: 'limit', message: 'limit must be between 1 and 50.' });
    } else {
      limit = parsedLimit;
    }
  }

  const hasRera = query.hasRera === 'true' || query.hasRera === true;

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid search parameters provided.', errors);
  }

  return {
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
  };
}

function validateCreatePropertyInput(body) {
  const errors = [];

  const title = (body.title || '').trim();
  const description = (body.description || '').trim();
  const purpose = (body.purpose || '').trim().toUpperCase();
  const category = (body.category || '').trim().toUpperCase();
  const source = (body.source || 'OWNER').trim().toUpperCase();
  const areaUnit = (body.areaUnit || 'SQ_FT').trim().toUpperCase();

  if (!title || title.length < 5 || title.length > 150) {
    errors.push({ field: 'title', message: 'Title must be between 5 and 150 characters.' });
  }

  if (!purpose || !Object.values(PropertyPurpose).includes(purpose)) {
    errors.push({
      field: 'purpose',
      message: `Purpose must be one of: ${Object.values(PropertyPurpose).join(', ')}.`,
    });
  }

  if (!category || !Object.values(PropertyCategory).includes(category)) {
    errors.push({
      field: 'category',
      message: `Category must be one of: ${Object.values(PropertyCategory).join(', ')}.`,
    });
  }

  if (source && !Object.values(PropertySource).includes(source)) {
    errors.push({
      field: 'source',
      message: `Source must be one of: ${Object.values(PropertySource).join(', ')}.`,
    });
  }

  if (areaUnit && !Object.values(AreaUnit).includes(areaUnit)) {
    errors.push({
      field: 'areaUnit',
      message: `Area unit must be one of: ${Object.values(AreaUnit).join(', ')}.`,
    });
  }

  const price = Number(body.price);
  if (isNaN(price) || price <= 0) {
    errors.push({ field: 'price', message: 'Price must be a positive number.' });
  }

  const builtUpArea = body.builtUpArea ? Number(body.builtUpArea) : null;
  const carpetArea = body.carpetArea ? Number(body.carpetArea) : null;
  const plotArea = body.plotArea ? Number(body.plotArea) : null;

  if (!builtUpArea && !carpetArea && !plotArea) {
    errors.push({
      field: 'area',
      message: 'At least one area measurement (builtUpArea, carpetArea, or plotArea) is required.',
    });
  }

  // Address validation
  const address = body.address || {};
  const state = (address.state || '').trim();
  const district = (address.district || address.city || '').trim();
  const city = (address.city || '').trim();
  const locality = (address.locality || '').trim();
  const pincode = (address.pincode || '').trim();

  if (!state) errors.push({ field: 'address.state', message: 'State is required.' });
  if (!city) errors.push({ field: 'address.city', message: 'City is required.' });
  if (!locality) errors.push({ field: 'address.locality', message: 'Locality is required.' });
  if (!pincode || !PINCODE_REGEX.test(pincode)) {
    errors.push({
      field: 'address.pincode',
      message: 'Pincode must be a valid 6-digit Indian postal code.',
    });
  }

  // Land Proof (Patta / Chitta) validation
  const landProofType = (body.landProofType || 'PATTA').trim().toUpperCase();
  const landProofNumber = (body.landProofNumber || '').trim();
  const registeredOwnerName = (body.registeredOwnerName || '').trim();

  if (landProofNumber && !registeredOwnerName) {
    errors.push({
      field: 'registeredOwnerName',
      message: 'Registered owner / titleholder name is required when Patta or Chitta number is provided.',
    });
  }
  if (registeredOwnerName && !landProofNumber) {
    errors.push({
      field: 'landProofNumber',
      message: 'Patta or Chitta number is required when registered owner name is provided.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid property details provided.', errors);
  }

  return {
    title,
    description: description || 'Property details to be updated.',
    purpose,
    category,
    source,
    price,
    priceNegotiable: Boolean(body.priceNegotiable),
    maintenanceCharges: body.maintenanceCharges ? Number(body.maintenanceCharges) : null,
    builtUpArea,
    carpetArea,
    plotArea,
    areaUnit,
    landProofType: landProofType || 'PATTA',
    landProofNumber: landProofNumber || null,
    registeredOwnerName: registeredOwnerName || null,
    address: {
      state,
      district,
      city,
      locality,
      pincode,
      landmark: address.landmark ? address.landmark.trim() : null,
      showExactLocation: Boolean(address.showExactLocation),
    },
    features: body.features
      ? {
          bedrooms: body.features.bedrooms ? parseInt(body.features.bedrooms, 10) : null,
          bathrooms: body.features.bathrooms ? parseInt(body.features.bathrooms, 10) : null,
          balconies: body.features.balconies ? parseInt(body.features.balconies, 10) : null,
          floorNumber: body.features.floorNumber ? parseInt(body.features.floorNumber, 10) : null,
          totalFloors: body.features.totalFloors ? parseInt(body.features.totalFloors, 10) : null,
          furnishing: Object.values(FurnishingStatus).includes(body.features.furnishing)
            ? body.features.furnishing
            : null,
          facing: Object.values(FacingDirection).includes(body.features.facing)
            ? body.features.facing
            : null,
          possessionStatus: Object.values(PossessionStatus).includes(body.features.possessionStatus)
            ? body.features.possessionStatus
            : null,
          parkingSpaces: body.features.parkingSpaces ? parseInt(body.features.parkingSpaces, 10) : 0,
        }
      : null,
    rera: body.reraNumber
      ? {
          reraState: state,
          registrationNumber: body.reraNumber.trim(),
        }
      : null,
  };
}

module.exports = {
  validateSearchQuery,
  validateCreatePropertyInput,
  ALLOWED_SORT_OPTIONS,
};
