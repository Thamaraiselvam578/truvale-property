'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Grid';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';
import AddressAutocomplete from '@/components/maps/AddressAutocomplete';
import PropertyGoogleMap from '@/components/maps/PropertyGoogleMap';
import { CircularProgress } from '@mui/material';

const STEPS = [
  'Purpose & Type',
  'Location & Address',
  'Area & Specifications',
  'Price & Financials',
  'Land Proof & Legal Details',
];

const LAND_PROOF_OPTIONS = [
  { value: 'PATTA', label: 'Patta Extract (Tamil Nadu / AP Land Administration)' },
  { value: 'CHITTA', label: 'Chitta Extract (Village Land Record)' },
  { value: 'PATTA_CHITTA', label: 'Combined Patta & Chitta Extract' },
  { value: 'KHATA', label: 'Khata / Pahani / 7/12 Extract (Karnataka / Maharashtra)' },
];

const PURPOSE_OPTIONS = [
  { value: 'SALE', label: 'For Sale' },
  { value: 'RENT', label: 'For Rent' },
  { value: 'LEASE', label: 'Commercial Lease' },
];

const CATEGORY_OPTIONS = [
  { value: 'APARTMENT', label: 'Apartment / Flat' },
  { value: 'INDEPENDENT_HOUSE', label: 'Independent House' },
  { value: 'VILLA', label: 'Villa' },
  { value: 'BUILDER_FLOOR', label: 'Builder Floor' },
  { value: 'PLOT_RESIDENTIAL', label: 'Residential Plot / Land' },
  { value: 'LAND_AGRICULTURAL', label: 'Agricultural Land / Farm' },
  { value: 'OFFICE', label: 'Commercial Office Space' },
  { value: 'SHOP', label: 'Shop / Retail Showroom' },
];

const AREA_UNITS = [
  { value: 'SQ_FT', label: 'Square Feet (sq.ft)' },
  { value: 'SQ_YD', label: 'Square Yards (Gaj)' },
  { value: 'ACRE', label: 'Acres' },
  { value: 'CENT', label: 'Cents (South India)' },
  { value: 'GUNTHA', label: 'Gunthas (Maharashtra/Karnataka/TS)' },
  { value: 'GROUND', label: 'Grounds (Tamil Nadu)' },
];

const FACING_OPTIONS = [
  { value: '', label: 'Select Facing' },
  { value: 'NORTH', label: 'North' },
  { value: 'SOUTH', label: 'South' },
  { value: 'EAST', label: 'East' },
  { value: 'WEST', label: 'West' },
  { value: 'NORTH_EAST', label: 'North-East' },
  { value: 'SOUTH_EAST', label: 'South-East' },
];

export default function NewPropertyWizard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    purpose: 'SALE',
    category: 'APARTMENT',
    title: '',
    address: {
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      taluk: 'Bengaluru East',
      village: '',
      city: 'Bengaluru',
      locality: '',
      pincode: '',
      landmark: '',
      latitude: null,
      longitude: null,
      showExactLocation: false,
    },
    builtUpArea: '',
    carpetArea: '',
    plotArea: '',
    areaUnit: 'SQ_FT',
    bedrooms: '2',
    bathrooms: '2',
    balconies: '1',
    floorNumber: '',
    totalFloors: '',
    facing: '',
    parkingSpaces: '1',
    price: '',
    priceNegotiable: false,
    maintenanceCharges: '',
    landProofType: 'PATTA',
    landProofNumber: '',
    registeredOwnerName: '',
    description: '',
    reraNumber: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
    }
  }, [user, authLoading, router]);

  const handleNext = () => {
    setError(null);

    // Step 1 Validation
    if (activeStep === 0) {
      if (!form.title || form.title.length < 5) {
        setError('Please enter a descriptive property title (minimum 5 characters).');
        return;
      }
    }

    // Step 2 Validation
    if (activeStep === 1) {
      if (!form.address.city || !form.address.locality) {
        setError('Please provide both City and Locality.');
        return;
      }
      if (!/^[1-9][0-9]{5}$/.test(form.address.pincode)) {
        setError('Please provide a valid 6-digit Indian postal code (Pincode).');
        return;
      }
    }

    // Step 3 Validation
    if (activeStep === 2) {
      const isPlot = form.category.includes('PLOT') || form.category.includes('LAND');
      if (isPlot && !form.plotArea) {
        setError('Please provide the plot/land area.');
        return;
      }
      if (!isPlot && !form.builtUpArea && !form.carpetArea) {
        setError('Please provide the built-up or carpet area.');
        return;
      }
    }

    // Step 4 Validation
    if (activeStep === 3) {
      if (!form.price || Number(form.price) <= 0) {
        setError('Please enter a valid price in INR.');
        return;
      }
    }

    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError(null);
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async (submitForReview = false) => {
    setError(null);

    // Land Proof Validation
    if (!form.landProofNumber || form.landProofNumber.trim().length < 2) {
      setError('Please provide a valid Patta or Chitta number for land ownership proof.');
      return;
    }
    if (!form.registeredOwnerName || form.registeredOwnerName.trim().length < 2) {
      setError('Please provide the registered titleholder / owner name as recorded on the Patta or Chitta document.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        title: form.title,
        description: form.description || 'Spacious property with verified documentation.',
        purpose: form.purpose,
        category: form.category,
        price: Number(form.price),
        priceNegotiable: form.priceNegotiable,
        maintenanceCharges: form.maintenanceCharges ? Number(form.maintenanceCharges) : null,
        builtUpArea: form.builtUpArea ? Number(form.builtUpArea) : null,
        carpetArea: form.carpetArea ? Number(form.carpetArea) : null,
        plotArea: form.plotArea ? Number(form.plotArea) : null,
        areaUnit: form.areaUnit,
        landProofType: form.landProofType,
        landProofNumber: form.landProofNumber.trim(),
        registeredOwnerName: form.registeredOwnerName.trim(),
        address: form.address,
        features: {
          bedrooms: form.bedrooms ? parseInt(form.bedrooms, 10) : null,
          bathrooms: form.bathrooms ? parseInt(form.bathrooms, 10) : null,
          balconies: form.balconies ? parseInt(form.balconies, 10) : null,
          floorNumber: form.floorNumber ? parseInt(form.floorNumber, 10) : null,
          totalFloors: form.totalFloors ? parseInt(form.totalFloors, 10) : null,
          facing: form.facing || null,
          parkingSpaces: parseInt(form.parkingSpaces, 10) || 0,
        },
        reraNumber: form.reraNumber ? form.reraNumber.trim() : null,
      };

      const res = await apiClient('/properties', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const newPropertyId = res.data?.id;

      if (submitForReview && newPropertyId) {
        await apiClient(`/properties/${newPropertyId}/submit`, { method: 'POST' });
      }

      router.push('/dashboard/properties');
    } catch (err) {
      setError(err.message || 'Failed to create listing. Please check the form.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
        <Typography variant="h2" sx={{ fontWeight: 800, mb: 1 }}>
          Post a Property
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          List your residential, commercial, or plot property across India with zero broker spam
        </Typography>

        <Paper sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Step 0: Purpose & Category */}
          {activeStep === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Listing Purpose"
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                >
                  {PURPOSE_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Property Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Listing Title"
                  placeholder="e.g. Spacious 3 BHK Apartment in Whitefield with Clubhouse"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  helperText="A clear, honest title specifying property type and locality."
                />
              </Grid>
            </Grid>
          )}

          {/* Step 1: Location & Address */}
          {activeStep === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <AddressAutocomplete
                  label="Search Address / Locality with Google Places"
                  placeholder="e.g. Survey No 42, Varthur Main Road, Whitefield, Bengaluru"
                  onAddressSelect={(geo) => {
                    setForm((prev) => ({
                      ...prev,
                      address: {
                        ...prev.address,
                        state: geo.state || prev.address.state,
                        district: geo.district || prev.address.district || geo.city || prev.address.city,
                        taluk: geo.taluk || prev.address.taluk,
                        village: geo.village || prev.address.village,
                        city: geo.city || prev.address.city,
                        locality: geo.locality || prev.address.locality,
                        pincode: geo.pincode || prev.address.pincode,
                        landmark: geo.addressLine || prev.address.landmark,
                        latitude: geo.latitude,
                        longitude: geo.longitude,
                      },
                    }));
                  }}
                  helperText="Search Google Places to automatically autofill locality, city, district, taluk, state, pincode, and exact GPS coordinates"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="State"
                  value={form.address.state}
                  onChange={(e) =>
                    setForm({ ...form, address: { ...form.address, state: e.target.value } })
                  }
                  helperText="Auto-filled via Google Places"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="District"
                  value={form.address.district}
                  onChange={(e) =>
                    setForm({ ...form, address: { ...form.address, district: e.target.value } })
                  }
                  helperText="Auto-filled via Google Places"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Taluk / Tehsil"
                  value={form.address.taluk}
                  onChange={(e) =>
                    setForm({ ...form, address: { ...form.address, taluk: e.target.value } })
                  }
                  placeholder="e.g. Bengaluru East, Anekal"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="City / Town"
                  value={form.address.city}
                  onChange={(e) =>
                    setForm({ ...form, address: { ...form.address, city: e.target.value } })
                  }
                  helperText="Auto-filled via Google Places"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Locality / Neighborhood"
                  placeholder="e.g. Whitefield, Anna Nagar, Gachibowli"
                  value={form.address.locality}
                  onChange={(e) =>
                    setForm({ ...form, address: { ...form.address, locality: e.target.value } })
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Pincode"
                  placeholder="e.g. 560066"
                  value={form.address.pincode}
                  onChange={(e) =>
                    setForm({ ...form, address: { ...form.address, pincode: e.target.value } })
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Landmark (Optional)"
                  placeholder="e.g. Near Hope Farm Junction"
                  value={form.address.landmark}
                  onChange={(e) =>
                    setForm({ ...form, address: { ...form.address, landmark: e.target.value } })
                  }
                />
              </Grid>

              {form.address.latitude && form.address.longitude && (
                <Grid item xs={12}>
                  <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5 }}>
                      Selected Pin on Google Map
                    </Typography>
                    <PropertyGoogleMap
                      latitude={form.address.latitude}
                      longitude={form.address.longitude}
                      title={form.title || 'Property Location'}
                      locality={form.address.locality}
                      city={form.address.city}
                      state={form.address.state}
                    />
                  </Box>
                </Grid>
              )}

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.address.showExactLocation}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          address: { ...form.address, showExactLocation: e.target.checked },
                        })
                      }
                      color="primary"
                    />
                  }
                  label="Show exact street location to public (uncheck for privacy approximation)"
                />
              </Grid>
            </Grid>
          )}

          {/* Step 2: Area & Specifications */}
          {activeStep === 2 && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Area Measurement Unit"
                  value={form.areaUnit}
                  onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}
                >
                  {AREA_UNITS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Built-Up Area / Plot Area"
                  type="number"
                  placeholder="e.g. 1850"
                  value={form.builtUpArea || form.plotArea}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      builtUpArea: e.target.value,
                      plotArea: e.target.value,
                    })
                  }
                />
              </Grid>

              {!form.category.includes('PLOT') && !form.category.includes('LAND') && (
                <>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Bedrooms (BHK)"
                      type="number"
                      value={form.bedrooms}
                      onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Bathrooms"
                      type="number"
                      value={form.bathrooms}
                      onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Parking Spaces"
                      type="number"
                      value={form.parkingSpaces}
                      onChange={(e) => setForm({ ...form, parkingSpaces: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Facing Direction"
                      value={form.facing}
                      onChange={(e) => setForm({ ...form, facing: e.target.value })}
                    >
                      {FACING_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </>
              )}
            </Grid>
          )}

          {/* Step 3: Price & Financials */}
          {activeStep === 3 && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  required
                  label="Expected Price (INR ₹)"
                  type="number"
                  placeholder="e.g. 14500000 for 1.45 Cr, 35000 for rent"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Monthly Maintenance (₹)"
                  type="number"
                  placeholder="e.g. 4500"
                  value={form.maintenanceCharges}
                  onChange={(e) => setForm({ ...form, maintenanceCharges: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.priceNegotiable}
                      onChange={(e) => setForm({ ...form, priceNegotiable: e.target.checked })}
                      color="primary"
                    />
                  }
                  label="Price is slightly negotiable"
                />
              </Grid>
            </Grid>
          )}

          {/* Step 4: Land Proof & Legal Disclosures */}
          {activeStep === 4 && (
            <Grid container spacing={3}>
              {/* Mandatory Land Proof Section */}
              <Grid item xs={12}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: { xs: 2.5, sm: 3.5 },
                    borderRadius: 2.5,
                    bgcolor: 'rgba(27, 94, 32, 0.04)',
                    border: '1.5px solid rgba(27, 94, 32, 0.25)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <ShieldOutlinedIcon sx={{ color: '#1b5e20', fontSize: 26 }} />
                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#1b5e20' }}>
                      Mandatory Land Ownership Proof (Patta / Chitta)
                    </Typography>
                    <Chip
                      label="REQUIRED FOR VERIFICATION"
                      size="small"
                      color="success"
                      sx={{ fontWeight: 800, fontSize: '0.65rem' }}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Under Indian Land &amp; Revenue Administration, providing your official <strong>Patta or Chitta number</strong> along with the <strong>registered owner’s name</strong> ensures legal transparency and eliminates broker fraud.
                  </Typography>

                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        select
                        fullWidth
                        required
                        label="Land Document Type"
                        value={form.landProofType}
                        onChange={(e) => setForm({ ...form, landProofType: e.target.value })}
                        helperText="Revenue record format"
                      >
                        {LAND_PROOF_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        required
                        label="Patta / Chitta Number"
                        placeholder="e.g. 1428/2021 or CH-889"
                        value={form.landProofNumber}
                        onChange={(e) => setForm({ ...form, landProofNumber: e.target.value })}
                        helperText="Official revenue record / passbook number"
                        inputProps={{ 'aria-label': 'Patta or Chitta number' }}
                      />
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        required
                        label="Registered Owner Name"
                        placeholder="e.g. K. Rajagopalan / M. Lakshmi"
                        value={form.registeredOwnerName}
                        onChange={(e) => setForm({ ...form, registeredOwnerName: e.target.value })}
                        helperText="Exact titleholder name on Patta / Chitta"
                        inputProps={{ 'aria-label': 'Registered owner name' }}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Property Description"
                  placeholder="Describe your property facts: ventilation, road connectivity, nearby amenities, proximity to state highways, etc."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="RERA Registration Number (Optional for approved layouts/projects)"
                  placeholder="e.g. PRM/KA/RERA/1251/446/PR/..."
                  value={form.reraNumber}
                  onChange={(e) => setForm({ ...form, reraNumber: e.target.value })}
                  helperText="Helps build trust with buyers. We cross-verify this directly on state RERA portals."
                />
              </Grid>
            </Grid>
          )}

          {/* Wizard Controls */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 5, pt: 3, borderTop: 1, borderColor: 'divider' }}>
            <Button disabled={activeStep === 0 || submitting} onClick={handleBack}>
              Back
            </Button>

            <Box sx={{ display: 'flex', gap: 2 }}>
              {activeStep === STEPS.length - 1 ? (
                <>
                  <Button
                    variant="outlined"
                    color="primary"
                    disabled={submitting}
                    onClick={() => handleSubmit(false)}
                  >
                    Save as Draft
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={submitting}
                    onClick={() => handleSubmit(true)}
                    sx={{ fontWeight: 700 }}
                  >
                    {submitting ? <CircularProgress size={22} color="inherit" /> : 'Submit for Review'}
                  </Button>
                </>
              ) : (
                <Button variant="contained" color="primary" onClick={handleNext} sx={{ fontWeight: 700 }}>
                  Continue
                </Button>
              )}
            </Box>
          </Box>
        </Paper>
      </Container>

      <Footer />
    </Box>
  );
}
