// Serializer to strip sensitive credentials and return safe user shapes

function serializeUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    phone: user.phone || null,
    role: user.role,
    status: user.status,
    profile: user.profile
      ? {
          displayName: user.profile.displayName,
          avatarUrl: user.profile.avatarUrl || null,
          companyName: user.profile.companyName || null,
          reraNumber: user.profile.reraNumber || null,
          addressLine: user.profile.addressLine || null,
          city: user.profile.city || null,
          state: user.profile.state || null,
          pincode: user.profile.pincode || null,
          idType: user.profile.idType || null,
          idNumber: user.profile.idNumber || null,
          idVerified: Boolean(user.profile.idVerified),
          idVerifiedAt: user.profile.idVerifiedAt || null,
          profileCompleted: Boolean(user.profile.profileCompleted),
        }
      : null,
    createdAt: user.createdAt,
  };
}

module.exports = {
  serializeUser,
};
