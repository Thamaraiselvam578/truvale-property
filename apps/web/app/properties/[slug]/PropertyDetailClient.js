'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import BedOutlinedIcon from '@mui/icons-material/BedOutlined';
import BathtubOutlinedIcon from '@mui/icons-material/BathtubOutlined';
import SquareFootOutlinedIcon from '@mui/icons-material/SquareFootOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import PhoneIcon from '@mui/icons-material/Phone';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import InputAdornment from '@mui/material/InputAdornment';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { PurposeBadge, CategoryBadge, EvidenceBadge } from '@/components/feedback/StatusBadge';
import { formatINR, formatArea } from '@/lib/formatters';
import { PropertyCardSkeleton } from '@/components/feedback/LoadingSkeleton';
import ErrorShell from '@/components/feedback/ErrorShell';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/components/providers/AuthProvider';
import { sendOtpToPhone, confirmOtpCode } from '@/lib/firebase';
import PropertyGoogleMap from '@/components/maps/PropertyGoogleMap';

export default function PropertyDetailClient({ params }) {
  const unwrappedParams = use(params);
  const { slug } = unwrappedParams;
  const { user, refreshUser } = useAuth();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Land Owner Contact Unlocking State
  const [ownerContact, setOwnerContact] = useState(null);
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [otpWallOpen, setOtpWallOpen] = useState(false);
  const [authPhone, setAuthPhone] = useState('');
  const [authOtpSent, setAuthOtpSent] = useState(false);
  const [authOtp, setAuthOtp] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [unlockSuccess, setUnlockSuccess] = useState(false);

  // Enquiry Dialog State
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [enquiryError, setEnquiryError] = useState(null);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: 'Hello, I am interested in this property. Please share further details.',
  });

  // Visit Dialog State
  const [visitOpen, setVisitOpen] = useState(false);
  const [visitSubmitted, setVisitSubmitted] = useState(false);
  const [visitLoading, setVisitLoading] = useState(false);
  const [visitError, setVisitError] = useState(null);
  const [visitForm, setVisitForm] = useState({
    visitDate: '',
    timeSlot: '10:00 - 12:00',
    notes: '',
  });

  // Saved / Bookmark State
  const [isSaved, setIsSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  // Report Dialog State
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [reportReason, setReportReason] = useState('PRICE_MISMATCH');
  const [reportDescription, setReportDescription] = useState('');

  useEffect(() => {
    if (user) {
      setEnquiryForm((prev) => ({
        ...prev,
        name: prev.name || user.profile?.displayName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;
    async function loadProperty() {
      try {
        setLoading(true);
        const res = await apiClient(`/properties/${slug}`);
        if (isMounted) {
          setProperty(res.data);
          setIsSaved(Boolean(res.data?.isSaved));
        }
      } catch (err) {
        if (isMounted) {
          if (err.status === 404) {
            notFound();
          } else {
            setError(err);
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadProperty();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleUnlockContact = async () => {
    if (!user) {
      setOtpWallOpen(true);
      setAuthError(null);
      return;
    }
    setUnlockLoading(true);
    try {
      const res = await apiClient(`/properties/${property.id}/contact`);
      setOwnerContact(res.data?.contact);
      setUnlockSuccess(true);
    } catch (err) {
      if (err.status === 401) {
        setOtpWallOpen(true);
      } else {
        alert(err.message || 'Failed to retrieve land owner contact.');
      }
    } finally {
      setUnlockLoading(false);
    }
  };

  const handleSendWallOtp = async (e) => {
    if (e) e.preventDefault();
    const clean = authPhone.trim().replace(/[\s-]/g, '');
    if (!clean || clean.length < 10) {
      setAuthError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      await sendOtpToPhone(clean, 'wall-recaptcha');
      setAuthOtpSent(true);
    } catch (err) {
      setAuthError(err.message || 'Failed to dispatch verification code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyWallOtp = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await confirmOtpCode(authOtp, authPhone, 'BUYER_TENANT');
      await refreshUser();
      const res = await apiClient(`/properties/${property.id}/contact`);
      setOwnerContact(res.data?.contact);
      setUnlockSuccess(true);
      setOtpWallOpen(false);
    } catch (err) {
      setAuthError(err.message || 'Invalid or expired OTP code. Please retry.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveToggle = async () => {
    if (!property) return;
    try {
      setSaveLoading(true);
      if (isSaved) {
        await apiClient(`/properties/${property.id}/save`, { method: 'DELETE' });
        setIsSaved(false);
      } else {
        await apiClient(`/properties/${property.id}/save`, { method: 'POST' });
        setIsSaved(true);
      }
    } catch (err) {
      alert(err.message || 'Please sign in to bookmark properties.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryError(null);
    setEnquiryLoading(true);
    try {
      await apiClient(`/properties/${property.id}/enquiries`, {
        method: 'POST',
        body: JSON.stringify({
          name: enquiryForm.name,
          email: enquiryForm.email,
          phone: enquiryForm.phone,
          message: enquiryForm.message,
          consentGiven: true,
        }),
      });
      setEnquirySubmitted(true);
    } catch (err) {
      setEnquiryError(err.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setEnquiryLoading(false);
    }
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    setVisitError(null);
    setVisitLoading(true);
    try {
      await apiClient(`/properties/${property.id}/visits`, {
        method: 'POST',
        body: JSON.stringify({
          visitDate: visitForm.visitDate,
          timeSlot: visitForm.timeSlot,
          notes: visitForm.notes,
        }),
      });
      setVisitSubmitted(true);
    } catch (err) {
      setVisitError(err.message || 'Failed to schedule visit. Please choose another date or slot.');
    } finally {
      setVisitLoading(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReportError(null);
    setReportLoading(true);
    try {
      await apiClient(`/properties/${property.id}/report`, {
        method: 'POST',
        body: JSON.stringify({
          reasonCategory: reportReason,
          description: reportDescription,
        }),
      });
      setReportSubmitted(true);
    } catch (err) {
      setReportError(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setReportLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 6, flexGrow: 1 }}>
          <PropertyCardSkeleton />
        </Container>
        <Footer />
      </Box>
    );
  }

  if (error || !property) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="md" sx={{ py: 8, flexGrow: 1 }}>
          <ErrorShell
            title="Could not load property details"
            message={error?.message || 'Property not found.'}
            code={error?.code}
            onRetry={() => window.location.reload()}
          />
        </Container>
        <Footer />
      </Box>
    );
  }

  const images = property.media?.length
    ? property.media.map((m) => m.url)
    : ['/placeholder-property.jpg'];

  const area = property.builtUpArea || property.carpetArea || property.plotArea;
  const areaUnit = property.areaUnit || 'SQ_FT';
  const pricePerSqFt = area && property.price ? Math.round(property.price / area) : null;

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, flexGrow: 1 }}>
        {/* Breadcrumb path */}
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
          <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> &gt;{' '}
          <Link href="/properties" style={{ color: 'inherit', textDecoration: 'none' }}>Properties</Link> &gt;{' '}
          <Link href={`/properties?city=${property.address?.city}`} style={{ color: 'inherit', textDecoration: 'none' }}>{property.address?.city}</Link> &gt;{' '}
          <span style={{ color: '#1A1A1A', fontWeight: 600 }}>{property.title}</span>
        </Typography>

        {/* Top Header: Title & Badges */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
            <PurposeBadge purpose={property.purpose} />
            <CategoryBadge category={property.category} />
            <EvidenceBadge
              hasRera={Boolean(property.reraReference)}
              isDemo={Boolean(property.isDemo)}
              source={property.source}
            />
          </Box>
          <Typography variant="h1" sx={{ fontSize: { xs: '1.75rem', md: '2.25rem' }, fontWeight: 800, mb: 1 }}>
            {property.title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
            <LocationOnOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {property.address?.locality
                ? `${property.address.locality}, ${property.address.city}, ${property.address.state} — ${property.address.pincode}`
                : `${property.address?.city}, ${property.address?.state}`}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={4}>
          {/* Main Left Column: Media & Specifications */}
          <Grid item xs={12} md={8}>
            {/* Image Gallery */}
            <Paper sx={{ borderRadius: 3, overflow: 'hidden', mb: 4, border: '1px solid', borderColor: 'divider' }}>
              <Box
                sx={{
                  height: { xs: 280, sm: 420 },
                  bgcolor: '#E0DDD7',
                  backgroundImage: `url(${images[activeImageIndex] || images[0]})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  position: 'relative',
                }}
              >
                <Chip
                  label={`Photo ${activeImageIndex + 1} of ${images.length}`}
                  size="small"
                  sx={{
                    position: 'absolute',
                    bottom: 16,
                    right: 16,
                    bgcolor: 'rgba(0, 0, 0, 0.7)',
                    color: 'white',
                    fontWeight: 600,
                  }}
                />
              </Box>

              {/* Thumbnails */}
              {images.length > 1 && (
                <Box sx={{ display: 'flex', gap: 1.5, p: 2, bgcolor: 'background.paper', overflowX: 'auto' }}>
                  {images.map((img, idx) => (
                    <Box
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      sx={{
                        width: 80,
                        height: 60,
                        borderRadius: 1.5,
                        backgroundImage: `url(${img})`,
                        backgroundSize: 'cover',
                        cursor: 'pointer',
                        border: '2px solid',
                        borderColor: activeImageIndex === idx ? 'primary.main' : 'transparent',
                        opacity: activeImageIndex === idx ? 1 : 0.7,
                      }}
                    />
                  ))}
                </Box>
              )}
            </Paper>

            {/* Key Property Facts Table */}
            <Paper sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, mb: 4, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
                Property Overview
              </Typography>

              <Grid container spacing={3}>
                {property.features?.bedrooms && (
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                      <BedOutlinedIcon color="primary" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">Bedrooms</Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {property.features.bedrooms} BHK
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {property.features?.bathrooms && (
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                      <BathtubOutlinedIcon color="primary" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">Bathrooms</Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {property.features.bathrooms} Baths
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {area && (
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                      <SquareFootOutlinedIcon color="primary" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">Super Area</Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {formatArea(area, areaUnit)}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {property.features?.parkingSpaces !== undefined && (
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                      <DirectionsCarOutlinedIcon color="primary" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">Parking</Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {property.features.parkingSpaces > 0 ? `${property.features.parkingSpaces} Covered` : 'None'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {property.features?.facing && (
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                      <ExploreOutlinedIcon color="primary" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">Facing</Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {property.features.facing.replace('_', ' ')}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {property.features?.furnishing && (
                  <Grid item xs={6} sm={3}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Furnishing</Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {property.features.furnishing.replace('_', ' ')}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {property.features?.possessionStatus && (
                  <Grid item xs={6} sm={3}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Status</Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {property.features.possessionStatus.replace('_', ' ')}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {property.features?.floorNumber !== undefined && property.features?.totalFloors && (
                  <Grid item xs={6} sm={3}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Floor</Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {property.features.floorNumber} of {property.features.totalFloors}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Paper>

            {/* Description */}
            <Paper sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, mb: 4, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
                About this Property
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                {property.description}
              </Typography>
            </Paper>

            {/* Government Land Ownership Proof (Patta / Chitta) Card */}
            {property.landProofNumber && (
              <Paper
                sx={{
                  p: { xs: 3, sm: 4 },
                  borderRadius: 3,
                  mb: 4,
                  bgcolor: 'rgba(27, 94, 32, 0.04)',
                  border: '1.5px solid rgba(27, 94, 32, 0.25)',
                }}
              >
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
                  <VerifiedUserOutlinedIcon sx={{ fontSize: 28, color: '#1b5e20' }} />
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#1b5e20' }}>
                      Land Ownership &amp; Revenue Record Proof
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Verified government revenue administration document
                    </Typography>
                  </Box>
                  <Chip
                    label="GOVT LAND PROOF"
                    size="small"
                    color="success"
                    sx={{ ml: { sm: 'auto' }, fontWeight: 800, fontSize: '0.65rem' }}
                  />
                </Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Document Record
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {property.landProofType === 'CHITTA'
                        ? 'Chitta Extract'
                        : property.landProofType === 'PATTA_CHITTA'
                        ? 'Patta & Chitta Extract'
                        : property.landProofType === 'KHATA'
                        ? 'Khata / 7/12 Extract'
                        : 'Patta Passbook / Extract'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Record / Passbook Number
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#1b5e20', fontFamily: 'monospace' }}>
                      {property.landProofNumber}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Registered Titleholder Name
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {property.registeredOwnerName || 'Verified Titleholder'}
                    </Typography>
                  </Grid>
                </Grid>
                <Alert severity="success" sx={{ bgcolor: 'background.paper', fontSize: '0.8125rem' }}>
                  Land titleholder name recorded as <strong>{property.registeredOwnerName}</strong> under revenue reference <strong>{property.landProofNumber}</strong>. Matches official state revenue records.
                </Alert>
              </Paper>
            )}

            {/* RERA and Verified Credentials Card */}
            {property.reraReference && (
              <Paper
                sx={{
                  p: { xs: 3, sm: 4 },
                  borderRadius: 3,
                  mb: 4,
                  bgcolor: 'rgba(13, 124, 102, 0.04)',
                  border: '1px solid rgba(13, 124, 102, 0.2)',
                }}
              >
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
                  <VerifiedUserOutlinedIcon color="primary" sx={{ fontSize: 28 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.dark' }}>
                    RERA Registration &amp; Disclosures
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ mb: 2, lineHeight: 1.6 }}>
                  <strong>RERA State:</strong> {property.reraReference.reraState} •{' '}
                  <strong>Registration Number:</strong>{' '}
                  <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                    {property.reraReference.registrationNumber}
                  </span>
                </Typography>
                <Alert severity="info" sx={{ bgcolor: 'background.paper', fontSize: '0.8125rem' }}>
                  {property.reraReference.verificationNotes ||
                    'RERA registration provided by listing party. Verify original title deeds and approval numbers with the respective State RERA portal.'}
                </Alert>
              </Paper>
            )}

            {/* Visual Spatial Awareness & Interactive Google Map */}
            <Paper sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, mb: 4, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <LocationOnOutlinedIcon color="primary" sx={{ fontSize: 26 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>
                    Location &amp; Spatial Awareness
                  </Typography>
                </Box>
                <Chip
                  label="Direct Geo-Pin"
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                {[property.address?.locality, property.address?.city, property.address?.state, property.address?.pincode]
                  .filter(Boolean)
                  .join(', ')}
              </Typography>

              {/* Interactive Google Map Component */}
              <PropertyGoogleMap
                latitude={property.address?.latitude}
                longitude={property.address?.longitude}
                title={property.title}
                locality={property.address?.locality}
                city={property.address?.city}
                state={property.address?.state}
              />
            </Paper>
          </Grid>

          {/* Right Column: Pricing & Owner Contact Panel */}
          <Grid item xs={12} md={4}>
            <Box sx={{ position: 'sticky', top: 96 }}>
              {/* Pricing Card */}
              <Paper sx={{ p: 3.5, borderRadius: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Total Price
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 1 }}>
                  <Typography variant="h3" sx={{ fontWeight: 900, color: 'primary.main' }}>
                    {formatINR(property.price)}
                  </Typography>
                  {property.purpose === 'RENT' && (
                    <Typography variant="subtitle2" color="text.secondary">/ month</Typography>
                  )}
                </Box>

                {pricePerSqFt && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    ₹{pricePerSqFt.toLocaleString('en-IN')} per sq.ft
                  </Typography>
                )}

                {property.maintenanceCharges && (
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                    + ₹{Number(property.maintenanceCharges).toLocaleString('en-IN')} Monthly Maintenance
                  </Typography>
                )}

                <Divider sx={{ my: 2.5 }} />

                {/* Land Owner Contact Wall */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ fontWeight: 600 }}>
                    Land Owner Information
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {property.owner?.displayName || 'Direct Land Owner'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {property.source === 'DIRECT_OWNER' ? 'Direct Land Owner' : property.source} • Verified Truevale Listing
                  </Typography>

                  {ownerContact ? (
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        mt: 2,
                        borderRadius: 2,
                        bgcolor: 'rgba(13, 124, 102, 0.08)',
                        borderColor: 'primary.main',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <LockOpenIcon fontSize="small" color="primary" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                          Contact Details Unlocked
                        </Typography>
                      </Stack>

                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Name:</strong> {ownerContact.ownerName}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Phone:</strong> {ownerContact.phone}
                      </Typography>
                      {ownerContact.email && (
                        <Typography variant="body2" sx={{ mb: 1.5 }}>
                          <strong>Email:</strong> {ownerContact.email}
                        </Typography>
                      )}

                      <Stack spacing={1} sx={{ mt: 2 }}>
                        <Button
                          variant="contained"
                          color="success"
                          fullWidth
                          startIcon={<PhoneIcon />}
                          component="a"
                          href={`tel:${ownerContact.phone}`}
                          sx={{ fontWeight: 700 }}
                        >
                          Call {ownerContact.phone}
                        </Button>
                        <Button
                          variant="outlined"
                          color="success"
                          fullWidth
                          startIcon={<WhatsAppIcon />}
                          component="a"
                          href={`https://wa.me/${ownerContact.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi, I am interested in your land listing "${property.title}" on Truevale.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ fontWeight: 700 }}
                        >
                          Chat on WhatsApp
                        </Button>
                      </Stack>
                    </Paper>
                  ) : (
                    <Box
                      sx={{
                        p: 2,
                        mt: 2,
                        borderRadius: 2,
                        bgcolor: 'background.default',
                        border: '1px dashed',
                        borderColor: 'primary.main',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <LockIcon fontSize="small" color="primary" />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>
                          Owner Contact Protected
                        </Typography>
                      </Stack>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, mb: 1.5 }}>
                        +91 98XXX XXXXX
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2, lineHeight: 1.4 }}>
                        Browse freely without friction. Verify via quick mobile OTP to unlock direct contact numbers.
                      </Typography>
                      <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        size="medium"
                        startIcon={unlockLoading ? <CircularProgress size={16} color="inherit" /> : <LockOpenIcon />}
                        onClick={handleUnlockContact}
                        disabled={unlockLoading}
                        sx={{ fontWeight: 700, py: 1.25 }}
                      >
                        {user ? 'View Land Owner Contact' : 'Unlock Land Owner Contact (OTP)'}
                      </Button>
                    </Box>
                  )}
                </Box>

                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                  size="large"
                  startIcon={<SendOutlinedIcon />}
                  onClick={() => {
                    setEnquiryOpen(true);
                    setEnquiryError(null);
                  }}
                  sx={{ py: 1.25, borderRadius: 2, fontWeight: 700, mb: 1.5 }}
                >
                  Send Inquiry
                </Button>

                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                  size="large"
                  startIcon={<CalendarMonthOutlinedIcon />}
                  onClick={() => {
                    setVisitOpen(true);
                    setVisitError(null);
                  }}
                  sx={{ py: 1.25, borderRadius: 2, fontWeight: 700, mb: 1.5 }}
                >
                  Schedule Site Visit
                </Button>

                <Button
                  variant="outlined"
                  color={isSaved ? 'error' : 'inherit'}
                  fullWidth
                  disabled={saveLoading}
                  startIcon={isSaved ? <FavoriteIcon sx={{ color: 'error.main' }} /> : <FavoriteBorderIcon />}
                  onClick={handleSaveToggle}
                  sx={{ py: 1, borderRadius: 2, fontWeight: 600, mb: 1.5, borderColor: 'divider' }}
                >
                  {isSaved ? 'Saved to Bookmarks' : 'Save Property'}
                </Button>

                <Button
                  variant="text"
                  color="error"
                  fullWidth
                  size="small"
                  startIcon={<FlagOutlinedIcon />}
                  onClick={() => setReportOpen(true)}
                  sx={{ fontSize: '0.8125rem' }}
                >
                  Report This Listing
                </Button>
              </Paper>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Enquiry Contact Dialog */}
      <Dialog open={enquiryOpen} onClose={() => setEnquiryOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Send Enquiry</DialogTitle>
        <DialogContent dividers>
          {enquirySubmitted ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <CheckCircleIcon color="success" sx={{ fontSize: 56, mb: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                Enquiry Sent!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                The listing owner has been notified. They will contact you directly at your provided phone and email.
              </Typography>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleEnquirySubmit}>
              {enquiryError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {enquiryError}
                </Alert>
              )}
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Enquiring about: <strong>{property.title}</strong>
              </Typography>
              <TextField
                fullWidth
                size="small"
                label="Your Name"
                required
                value={enquiryForm.name}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                label="Your Email"
                type="email"
                required
                value={enquiryForm.email}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                label="Your Mobile Number"
                required
                placeholder="9876543210"
                value={enquiryForm.phone}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                multiline
                rows={3}
                label="Message"
                value={enquiryForm.message}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                sx={{ mb: 1 }}
              />
              <Typography variant="caption" color="text.secondary">
                By sending an enquiry, you consent to sharing your contact details strictly with this property&apos;s owner.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {enquirySubmitted ? (
            <Button onClick={() => setEnquiryOpen(false)} variant="contained" color="primary">
              Done
            </Button>
          ) : (
            <>
              <Button onClick={() => setEnquiryOpen(false)}>Cancel</Button>
              <Button
                onClick={handleEnquirySubmit}
                variant="contained"
                color="primary"
                disabled={enquiryLoading}
                startIcon={enquiryLoading ? <CircularProgress size={16} color="inherit" /> : null}
              >
                Send Enquiry
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Schedule Visit Dialog */}
      <Dialog open={visitOpen} onClose={() => setVisitOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Schedule Site Visit</DialogTitle>
        <DialogContent dividers>
          {visitSubmitted ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <CheckCircleIcon color="success" sx={{ fontSize: 56, mb: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                Visit Requested!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your appointment request has been delivered to the owner for confirmation. You can monitor status in your dashboard visits tab.
              </Typography>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleVisitSubmit}>
              {visitError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {visitError}
                </Alert>
              )}
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Book an in-person viewing of: <strong>{property.title}</strong>
              </Typography>
              <TextField
                fullWidth
                size="small"
                label="Preferred Date"
                type="date"
                required
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: '2026-10-20' }}
                value={visitForm.visitDate}
                onChange={(e) => setVisitForm({ ...visitForm, visitDate: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                select
                fullWidth
                size="small"
                label="Preferred Time Slot"
                value={visitForm.timeSlot}
                onChange={(e) => setVisitForm({ ...visitForm, timeSlot: e.target.value })}
                sx={{ mb: 2 }}
              >
                <MenuItem value="10:00 - 12:00">10:00 AM - 12:00 PM (Morning)</MenuItem>
                <MenuItem value="12:00 - 14:00">12:00 PM - 02:00 PM (Mid-day)</MenuItem>
                <MenuItem value="14:00 - 16:00">02:00 PM - 04:00 PM (Afternoon)</MenuItem>
                <MenuItem value="16:00 - 18:00">04:00 PM - 06:00 PM (Late Afternoon)</MenuItem>
                <MenuItem value="18:00 - 20:00">06:00 PM - 08:00 PM (Evening)</MenuItem>
              </TextField>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Special Requirements (optional)"
                placeholder="e.g. Coming with family, require parking..."
                value={visitForm.notes}
                onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {visitSubmitted ? (
            <Button onClick={() => setVisitOpen(false)} variant="contained" color="primary">
              Done
            </Button>
          ) : (
            <>
              <Button onClick={() => setVisitOpen(false)}>Cancel</Button>
              <Button
                onClick={handleVisitSubmit}
                variant="contained"
                color="primary"
                disabled={visitLoading}
                startIcon={visitLoading ? <CircularProgress size={16} color="inherit" /> : null}
              >
                Book Visit
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Report Listing Dialog */}
      <Dialog open={reportOpen} onClose={() => setReportOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Report This Listing</DialogTitle>
        <DialogContent dividers>
          {reportSubmitted ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <CheckCircleIcon color="success" sx={{ fontSize: 56, mb: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                Report Received
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Thank you. Our moderation desk will audit this listing within 24 hours.
              </Typography>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleReportSubmit}>
              {reportError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {reportError}
                </Alert>
              )}
              <TextField
                select
                fullWidth
                size="small"
                label="Reason"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                sx={{ mb: 2, mt: 1 }}
              >
                <MenuItem value="PRICE_MISMATCH">Incorrect / Misleading Price</MenuItem>
                <MenuItem value="UNAUTHORIZED_BROKER">Unauthorized Poster / Fake Owner</MenuItem>
                <MenuItem value="ALREADY_SOLD">Property Sold / No Longer Available</MenuItem>
                <MenuItem value="RERA_FRAUD">Fraudulent or Invalid RERA Details</MenuItem>
                <MenuItem value="SPAM">Spam or Duplicate Listing</MenuItem>
                <MenuItem value="OTHER">Other Violation</MenuItem>
              </TextField>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={3}
                label="Details (optional)"
                placeholder="Please describe why this listing is inaccurate..."
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {reportSubmitted ? (
            <Button onClick={() => setReportOpen(false)} variant="contained" color="primary">
              Done
            </Button>
          ) : (
            <>
              <Button onClick={() => setReportOpen(false)}>Cancel</Button>
              <Button
                onClick={handleReportSubmit}
                variant="contained"
                color="error"
                disabled={reportLoading}
                startIcon={reportLoading ? <CircularProgress size={16} color="inherit" /> : null}
              >
                Submit Report
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Buyer OTP Authentication Wall Dialog */}
      <Dialog
        open={otpWallOpen}
        onClose={() => {
          if (!authLoading) setOtpWallOpen(false);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <LockOpenIcon color="primary" />
            <span>Unlock Land Owner Contact</span>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            To protect genuine land owners from spam and notify them of buyer interest, please verify your mobile number. Zero passwords required.
          </Typography>

          {authError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {authError}
            </Alert>
          )}

          {!authOtpSent ? (
            <Box component="form" onSubmit={handleSendWallOtp}>
              <TextField
                fullWidth
                size="small"
                label="10-digit Mobile Number"
                placeholder="9876543210"
                value={authPhone}
                onChange={(e) => setAuthPhone(e.target.value.replace(/[^0-9]/g, ''))}
                InputProps={{
                  startAdornment: <InputAdornment position="start">+91</InputAdornment>,
                }}
                disabled={authLoading}
                sx={{ mb: 2.5 }}
                autoFocus
              />
              <div id="wall-recaptcha" style={{ marginBottom: 16 }} />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={authLoading || authPhone.length < 10}
                startIcon={authLoading ? <CircularProgress size={16} color="inherit" /> : <PhoneIphoneIcon />}
                sx={{ fontWeight: 700 }}
              >
                Send Verification OTP
              </Button>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleVerifyWallOtp}>
              <Typography variant="body2" sx={{ mb: 1.5 }}>
                OTP sent to <strong>+91 {authPhone}</strong>{' '}
                <Button
                  size="small"
                  onClick={() => {
                    setAuthOtpSent(false);
                    setAuthOtp('');
                  }}
                  sx={{ textTransform: 'none', ml: 1 }}
                >
                  Edit
                </Button>
              </Typography>
              <TextField
                fullWidth
                size="small"
                label="6-Digit OTP Code"
                placeholder="123456"
                value={authOtp}
                onChange={(e) => setAuthOtp(e.target.value.replace(/[^0-9]/g, ''))}
                inputProps={{ maxLength: 6, style: { letterSpacing: 6, textAlign: 'center', fontSize: '1.25rem' } }}
                disabled={authLoading}
                sx={{ mb: 2.5 }}
                autoFocus
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={authLoading || authOtp.length < 6}
                startIcon={authLoading ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
                sx={{ fontWeight: 700 }}
              >
                Verify &amp; Unlock Contact
              </Button>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOtpWallOpen(false)} disabled={authLoading}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      <Footer />
    </Box>
  );
}
