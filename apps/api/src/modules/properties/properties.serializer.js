function serializeProperty(property) {
  if (!property) return null;

  const address = property.address
    ? {
        locality: property.address.locality,
        city: property.address.city,
        district: property.address.district,
        state: property.address.state,
        pincode: property.address.pincode,
        landmark: property.address.showExactLocation ? property.address.landmark : null,
        latitude: property.address.showExactLocation ? Number(property.address.latitude) : null,
        longitude: property.address.showExactLocation ? Number(property.address.longitude) : null,
      }
    : null;

  const features = property.features
    ? {
        bedrooms: property.features.bedrooms,
        bathrooms: property.features.bathrooms,
        balconies: property.features.balconies,
        floorNumber: property.features.floorNumber,
        totalFloors: property.features.totalFloors,
        furnishing: property.features.furnishing,
        facing: property.features.facing,
        possessionStatus: property.features.possessionStatus,
        possessionDate: property.features.possessionDate,
        ageOfProperty: property.features.ageOfProperty,
        parkingSpaces: property.features.parkingSpaces,
        roadWidthFeet: property.features.roadWidthFeet ? Number(property.features.roadWidthFeet) : null,
        boundaryWall: property.features.boundaryWall,
        cornerPlot: property.features.cornerPlot,
      }
    : null;

  const reraReference = property.reraReference
    ? {
        reraState: property.reraReference.reraState,
        registrationNumber: property.reraReference.registrationNumber,
        verificationMethod: property.reraReference.verificationMethod,
        verificationNotes: property.reraReference.verificationNotes,
        verifiedAt: property.reraReference.verifiedAt,
      }
    : null;

  return {
    id: property.id,
    slug: property.slug,
    title: property.title,
    description: property.description,
    purpose: property.purpose,
    category: property.category,
    source: property.source,
    status: property.status,
    price: Number(property.price),
    priceNegotiable: property.priceNegotiable,
    maintenanceCharges: property.maintenanceCharges ? Number(property.maintenanceCharges) : null,
    builtUpArea: property.builtUpArea ? Number(property.builtUpArea) : null,
    carpetArea: property.carpetArea ? Number(property.carpetArea) : null,
    plotArea: property.plotArea ? Number(property.plotArea) : null,
    areaUnit: property.areaUnit,
    contactVisibility: property.contactVisibility,
    isDemo: property.isDemo,
    viewsCount: property.viewsCount,
    landProofType: property.landProofType || 'PATTA',
    landProofNumber: property.landProofNumber || null,
    registeredOwnerName: property.registeredOwnerName || null,
    landProofVerified: Boolean(property.landProofVerified),
    landProofVerifiedAt: property.landProofVerifiedAt || null,
    address,
    features,
    reraReference,
    media: (property.media || []).map((m) => ({
      id: m.id,
      url: m.url,
      thumbnailUrl: m.thumbnailUrl || m.url,
      mediaType: m.mediaType,
      isCover: m.isCover,
      caption: m.caption,
    })),
    owner: property.owner
      ? {
          displayName: property.owner.profile?.displayName || 'Property Owner',
          role: property.owner.role,
          companyName: property.owner.profile?.companyName || null,
        }
      : null,
    createdAt: property.createdAt,
    updatedAt: property.updatedAt,
  };
}

function serializePropertyList(properties) {
  return (properties || []).map(serializeProperty);
}

module.exports = {
  serializeProperty,
  serializePropertyList,
};
