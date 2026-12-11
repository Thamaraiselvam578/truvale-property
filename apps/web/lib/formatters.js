/**
 * Indian Rupee and Metric/Imperial Area formatters.
 * Adheres strictly to Indian numbering conventions (Crores and Lakhs).
 */

/**
 * Formats a number or decimal into Indian Rupee notation (e.g., ₹1.45 Cr, ₹85 L, ₹38,000).
 *
 * @param {number|string} amount
 * @param {boolean} compact - whether to use Cr/Lakh notation for high amounts
 * @returns {string}
 */
export function formatINR(amount, compact = true) {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return '₹ --';
  }

  const num = Number(amount);

  if (!compact) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  }

  if (num >= 10000000) {
    const cr = num / 10000000;
    return `₹${cr.toFixed(cr % 1 === 0 ? 0 : 2)} Cr`;
  }

  if (num >= 100000) {
    const lakh = num / 100000;
    return `₹${lakh.toFixed(lakh % 1 === 0 ? 0 : 2)} L`;
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Formats area values with appropriate Indian unit labels.
 *
 * @param {number|string} value
 * @param {string} unit - SQ_FT, SQ_M, SQ_YD, ACRE, CENT, GUNTHA, HECTARE, GROUND
 * @returns {string}
 */
export function formatArea(value, unit = 'SQ_FT') {
  if (value === null || value === undefined || isNaN(Number(value))) {
    return '--';
  }

  const num = Number(value);
  const formattedNum = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(num);

  const unitLabels = {
    SQ_FT: 'sq.ft',
    SQ_M: 'sq.m',
    SQ_YD: 'sq.yd',
    ACRE: 'Acres',
    CENT: 'Cents',
    GUNTHA: 'Gunthas',
    HECTARE: 'Hectares',
    GROUND: 'Grounds',
    OTHER: 'units',
  };

  const label = unitLabels[unit] || unitLabels.SQ_FT;
  return `${formattedNum} ${label}`;
}

/**
 * Formats property category code to readable label.
 */
export function formatCategory(category) {
  const categories = {
    APARTMENT: 'Apartment',
    INDEPENDENT_HOUSE: 'Independent House',
    VILLA: 'Villa',
    BUILDER_FLOOR: 'Builder Floor',
    FARMHOUSE: 'Farmhouse',
    PLOT_RESIDENTIAL: 'Residential Plot',
    PLOT_COMMERCIAL: 'Commercial Plot',
    LAND_AGRICULTURAL: 'Agricultural Land',
    LAND_INDUSTRIAL: 'Industrial Land',
    OFFICE: 'Commercial Office',
    SHOP: 'Shop',
    SHOWROOM: 'Showroom',
    WAREHOUSE: 'Warehouse',
    OTHER: 'Other Property',
  };

  return categories[category] || category || 'Property';
}

/**
 * Formats property purpose code to readable label.
 */
export function formatPurpose(purpose) {
  const purposes = {
    SALE: 'For Sale',
    RENT: 'For Rent',
    LEASE: 'For Lease',
    RESALE: 'Resale',
    NEW_PROJECT: 'New Project',
  };

  return purposes[purpose] || purpose || '';
}
