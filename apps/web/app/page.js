'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PropertyCard from '@/components/property/PropertyCard';
import AddressAutocomplete from '@/components/maps/AddressAutocomplete';

// Featured verified properties
const FEATURED_PROPERTIES = [
  {
    id: 'prop-1',
    slug: 'spacious-3bhk-apartment-whitefield-bengaluru-demo',
    title: 'Premium 3 BHK Agricultural & Farm Retreat in Whitefield, Bengaluru',
    purpose: 'SALE',
    category: 'APARTMENT',
    source: 'OWNER',
    price: 14500000,
    priceNegotiable: true,
    builtUpArea: 1850,
    areaUnit: 'SQ_FT',
    isDemo: false,
    reraReference: { registrationNumber: 'PRM/KA/RERA/1251/446/PR/170915/000123' },
    address: {
      locality: 'Whitefield',
      city: 'Bengaluru',
      state: 'Karnataka',
    },
    features: {
      bedrooms: 3,
      bathrooms: 3,
      parkingSpaces: 1,
    },
  },
  {
    id: 'prop-2',
    slug: 'serene-residential-villa-plot-ecr-chennai-demo',
    title: '2400 Sq.Ft East-Facing Gated Villa Plot on ECR, Chennai',
    purpose: 'SALE',
    category: 'PLOT_RESIDENTIAL',
    source: 'AGENT',
    price: 8400000,
    priceNegotiable: false,
    plotArea: 2400,
    areaUnit: 'SQ_FT',
    isDemo: false,
    address: {
      locality: 'East Coast Road (ECR)',
      city: 'Chennai',
      state: 'Tamil Nadu',
    },
    features: {
      parkingSpaces: 0,
    },
  },
  {
    id: 'prop-3',
    slug: 'luxury-2bhk-flat-rent-gachibowli-hyderabad-demo',
    title: 'Prime 2 BHK Luxury Residence in Gachibowli, Hyderabad',
    purpose: 'RENT',
    category: 'APARTMENT',
    source: 'OWNER',
    price: 38000,
    priceNegotiable: true,
    builtUpArea: 1250,
    areaUnit: 'SQ_FT',
    isDemo: false,
    address: {
      locality: 'Gachibowli',
      city: 'Hyderabad',
      state: 'Telangana',
    },
    features: {
      bedrooms: 2,
      bathrooms: 2,
      parkingSpaces: 1,
    },
  },
];

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0); // 0: Buy, 1: Rent, 2: Plots, 3: Commercial
  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState('');

  const tabPurposes = ['SALE', 'RENT', 'SALE', 'SALE'];
  const tabCategories = ['', '', 'PLOT_RESIDENTIAL', 'OFFICE,SHOP,SHOWROOM'];

  const handleTabChange = (_event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (tabPurposes[activeTab]) params.set('purpose', tabPurposes[activeTab]);
    if (tabCategories[activeTab]) params.set('category', tabCategories[activeTab]);
    if (city.trim()) params.set('city', city.trim());
    if (searchQuery.trim()) params.set('q', searchQuery.trim());

    router.push(`/properties?${params.toString()}`);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: '#0D7C66',
          backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(212, 168, 83, 0.15), transparent 40%)',
          color: 'white',
          pt: { xs: 6, md: 10 },
          pb: { xs: 8, md: 12 },
          position: 'relative',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 780, mb: 4 }}>
            <Chip
              label="Truevale — India's Premier Land & Property Exchange"
              size="small"
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                fontWeight: 700,
                fontSize: '0.8125rem',
                mb: 2,
                px: 1,
              }}
            />
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
                mb: 2,
                color: 'white',
              }}
            >
              Discover &amp; Trade Verified Land &amp; Plots Across India
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontSize: { xs: '1rem', md: '1.125rem' },
                color: 'rgba(255, 255, 255, 0.9)',
                lineHeight: 1.6,
              }}
            >
              Strict geographic hierarchy (State → District → Taluk → Village), transparent land area boundaries in Acres &amp; Gunthas, and direct Land Owner contact unlocked via secure OTP.
            </Typography>
          </Box>

          {/* Search Box Card */}
          <Paper
            elevation={4}
            sx={{
              p: { xs: 2.5, md: 3.5 },
              borderRadius: 3.5,
              bgcolor: 'background.paper',
              color: 'text.primary',
            }}
          >
            {/* Tabs */}
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              textColor="primary"
              indicatorColor="primary"
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                mb: 3,
                '& .MuiTab-root': {
                  fontWeight: 700,
                  fontSize: '0.9375rem',
                  textTransform: 'none',
                  minWidth: 100,
                },
              }}
            >
              <Tab label="Buy Homes" />
              <Tab label="Rentals" />
              <Tab label="Plots & Land" />
              <Tab label="Commercial" />
            </Tabs>

            {/* Search Input Bar */}
            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                gap: 2,
                alignItems: 'stretch',
              }}
            >
              <Box sx={{ flex: { md: 1 } }}>
                <AddressAutocomplete
                  label=""
                  placeholder="City (e.g. Bengaluru, Chennai, Hyderabad)"
                  value={city}
                  onChange={(val) => setCity(val)}
                  onAddressSelect={(geo) => {
                    setCity(geo.city || geo.locality);
                  }}
                  startIcon={<LocationCityIcon color="action" fontSize="small" />}
                  showGpsButton={false}
                  helperText=""
                  types={['(cities)']}
                />
              </Box>

              <Box sx={{ flex: { md: 2 } }}>
                <AddressAutocomplete
                  label=""
                  placeholder="Search locality, project, or landmark with Google Places..."
                  value={searchQuery}
                  onChange={(val) => setSearchQuery(val)}
                  onAddressSelect={(geo) => {
                    setSearchQuery(geo.locality || geo.addressLine || geo.formattedAddress);
                    if (geo.city && !city) setCity(geo.city);
                  }}
                  startIcon={<SearchIcon color="action" fontSize="small" />}
                  showGpsButton={true}
                  helperText=""
                />
              </Box>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                startIcon={<SearchIcon />}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontWeight: 700,
                  fontSize: '1rem',
                  borderRadius: 2,
                }}
              >
                Search
              </Button>
            </Box>

            {/* Quick Filter Links */}
            <Stack direction="row" spacing={1} sx={{ mt: 2.5, flexWrap: 'wrap', gap: 1 }} alignItems="center">
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Popular:
              </Typography>
              <Link href="/properties?city=Bengaluru&q=Whitefield" style={{ textDecoration: 'none' }}>
                <Chip label="Flats in Whitefield" size="small" clickable sx={{ fontSize: '0.75rem' }} />
              </Link>
              <Link href="/properties?city=Chennai&category=PLOT_RESIDENTIAL" style={{ textDecoration: 'none' }}>
                <Chip label="Plots in ECR Chennai" size="small" clickable sx={{ fontSize: '0.75rem' }} />
              </Link>
              <Link href="/properties?city=Hyderabad&purpose=RENT" style={{ textDecoration: 'none' }}>
                <Chip label="Rentals in Gachibowli" size="small" clickable sx={{ fontSize: '0.75rem' }} />
              </Link>
            </Stack>
          </Paper>
        </Container>
      </Box>

      {/* Featured Properties Section */}
      <Box sx={{ py: { xs: 6, md: 9 } }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
            <Box>
              <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700, letterSpacing: '0.08em' }}>
                Curated Listings
              </Typography>
              <Typography variant="h2" sx={{ fontWeight: 800 }}>
                Featured Properties Across India
              </Typography>
            </Box>
            <Link href="/properties" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                color="primary"
                sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
              >
                Explore All Properties
              </Button>
            </Link>
          </Box>

          <Grid container spacing={3}>
            {FEATURED_PROPERTIES.map((prop) => (
              <Grid item xs={12} sm={6} md={4} key={prop.id}>
                <PropertyCard property={prop} />
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: 'center', mt: 4, display: { xs: 'block', sm: 'none' } }}>
            <Link href="/properties" style={{ textDecoration: 'none', display: 'block' }}>
              <Button variant="outlined" color="primary" fullWidth>
                Explore All Properties
              </Button>
            </Link>
          </Box>
        </Container>
      </Box>

      {/* Trust & Transparency Feature Grid */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: 'background.paper', borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 640, mx: 'auto', mb: 6 }}>
            <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
              The Bharat Property Standard
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 800, mb: 1.5 }}>
              Engineered for Trust &amp; Verification
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Real estate in India shouldn&apos;t feel like a gamble. We replace vague claims with clear evidence and direct owner access.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 4, height: '100%', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: 'rgba(13, 124, 102, 0.1)',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <VerifiedUserOutlinedIcon />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                  RERA &amp; Evidence Disclosures
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  Project registrations, state authority links, and reviewer provenance are explicitly displayed. No misleading &quot;100% verified&quot; labels.
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 4, height: '100%', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: 'rgba(212, 168, 83, 0.15)',
                    color: '#B8893A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <RuleOutlinedIcon />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                  Regional Unit Accuracy
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  Native support for Gunthas, Cents, Grounds, Acres, and Square Yards alongside standard Sq.Ft measurements.
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 4, height: '100%', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: 'rgba(13, 124, 102, 0.1)',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <LockOutlinedIcon />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                  Zero Telemarketer Spam
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  Your phone number is never auctioned to lead aggregators or third-party call centers. Inquiries connect directly with the owner.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Owner Post Property CTA */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: 'background.default' }}>
        <Container maxWidth="md">
          <Paper
            sx={{
              p: { xs: 4, md: 6 },
              borderRadius: 4,
              bgcolor: '#192823',
              color: 'white',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Typography variant="h2" sx={{ fontWeight: 800, mb: 1.5, color: 'white' }}>
              Are You a Land Owner or Developer?
            </Typography>
            <Typography variant="body1" sx={{ color: '#A0B2AD', maxWidth: 580, mx: 'auto', mb: 4, lineHeight: 1.6 }}>
              Onboard via Mobile Number + OTP, complete your legal Land Owner profile, and list agricultural acreage, layouts, or commercial plots directly to serious buyers with zero middleman interference.
            </Typography>
            <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
              <Link href="/auth/sign-in" style={{ textDecoration: 'none' }}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  sx={{
                    bgcolor: '#2e7d32',
                    color: 'white',
                    fontWeight: 800,
                    px: 4,
                    py: 1.25,
                    '&:hover': { bgcolor: '#1b5e20' },
                  }}
                >
                  Register as Land Owner (OTP)
                </Button>
              </Link>
              <Link href="/safety" style={{ textDecoration: 'none' }}>
                <Button
                  variant="outlined"
                  sx={{
                    color: 'white',
                    borderColor: 'rgba(255, 255, 255, 0.4)',
                    px: 3,
                    '&:hover': { borderColor: 'white', bgcolor: 'rgba(255, 255, 255, 0.05)' },
                  }}
                >
                  Learn About Safety Standards
                </Button>
              </Link>
            </Stack>
          </Paper>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
}
