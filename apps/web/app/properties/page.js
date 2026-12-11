'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Drawer from '@mui/material/Drawer';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PropertyCard from '@/components/property/PropertyCard';
import { PropertyGridSkeleton } from '@/components/feedback/LoadingSkeleton';
import EmptyState from '@/components/feedback/EmptyState';
import ErrorShell from '@/components/feedback/ErrorShell';
import AddressAutocomplete from '@/components/maps/AddressAutocomplete';
import { apiClient } from '@/lib/api-client';

const PURPOSE_OPTIONS = [
  { value: '', label: 'All Purposes' },
  { value: 'SALE', label: 'Buy (For Sale)' },
  { value: 'RENT', label: 'Rent (For Lease)' },
];

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Property Types' },
  { value: 'APARTMENT', label: 'Apartments & Flats' },
  { value: 'INDEPENDENT_HOUSE', label: 'Independent House' },
  { value: 'VILLA', label: 'Villas' },
  { value: 'PLOT_RESIDENTIAL', label: 'Residential Plots' },
  { value: 'LAND_AGRICULTURAL', label: 'Agricultural Land' },
  { value: 'OFFICE', label: 'Commercial Office' },
  { value: 'SHOP', label: 'Shop / Showroom' },
];

const BEDROOM_OPTIONS = [
  { value: '', label: 'Any BHK' },
  { value: '1', label: '1+ BHK' },
  { value: '2', label: '2+ BHK' },
  { value: '3', label: '3+ BHK' },
  { value: '4', label: '4+ BHK' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Local filter states synchronized with URL search params
  const [purpose, setPurpose] = useState(searchParams.get('purpose') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [queryText, setQueryText] = useState(searchParams.get('q') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '');
  const [hasRera, setHasRera] = useState(searchParams.get('hasRera') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });

  // Update URL whenever filters are applied
  const applyFilters = useCallback(
    (overrides = {}) => {
      const current = {
        purpose,
        category,
        city,
        q: queryText,
        minPrice,
        maxPrice,
        bedrooms,
        hasRera: hasRera ? 'true' : '',
        sort,
        page: '1', // Reset to page 1 on filter changes
        ...overrides,
      };

      const params = new URLSearchParams();
      Object.entries(current).forEach(([k, v]) => {
        if (v !== '' && v !== undefined && v !== null && v !== false) {
          params.set(k, String(v));
        }
      });

      router.push(`${pathname}?${params.toString()}`);
    },
    [purpose, category, city, queryText, minPrice, maxPrice, bedrooms, hasRera, sort, router, pathname]
  );

  // Fetch properties from API
  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const queryString = searchParams.toString();
      const res = await apiClient(`/properties?${queryString}`);
      setProperties(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 12, totalPages: 1 });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleResetFilters = () => {
    setPurpose('');
    setCategory('');
    setCity('');
    setQueryText('');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('');
    setHasRera(false);
    setSort('newest');
    setPage(1);
    router.push(pathname);
  };

  const handlePageChange = (_e, newPage) => {
    setPage(newPage);
    applyFilters({ page: String(newPage) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter Form Controls Sidebar/Drawer
  const renderFilterPanel = () => (
    <Box sx={{ p: { xs: 2.5, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Filters
        </Typography>
        <Button size="small" color="primary" onClick={handleResetFilters}>
          Clear All
        </Button>
      </Box>

      <Divider sx={{ mb: 2.5 }} />

      <Stack spacing={2.5}>
        <TextField
          select
          fullWidth
          size="small"
          label="Purpose"
          value={purpose}
          onChange={(e) => {
            setPurpose(e.target.value);
            applyFilters({ purpose: e.target.value });
          }}
        >
          {PURPOSE_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          fullWidth
          size="small"
          label="Property Type"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            applyFilters({ category: e.target.value });
          }}
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <AddressAutocomplete
          size="small"
          label="City"
          placeholder="e.g. Bengaluru, Chennai"
          value={city}
          onChange={(val) => setCity(val)}
          onAddressSelect={(geo) => {
            const selectedCity = geo.city || geo.locality;
            setCity(selectedCity);
            applyFilters({ city: selectedCity });
          }}
          helperText=""
          showGpsButton={false}
          types={['(cities)']}
        />

        <TextField
          select
          fullWidth
          size="small"
          label="Bedrooms"
          value={bedrooms}
          onChange={(e) => {
            setBedrooms(e.target.value);
            applyFilters({ bedrooms: e.target.value });
          }}
        >
          {BEDROOM_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <Box>
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 1 }}>
            Price Range (INR ₹)
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={6}>
              <TextField
                size="small"
                placeholder="Min"
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyFilters({ minPrice })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                placeholder="Max"
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyFilters({ maxPrice })}
              />
            </Grid>
          </Grid>
        </Box>

        <FormControlLabel
          control={
            <Checkbox
              checked={hasRera}
              onChange={(e) => {
                setHasRera(e.target.checked);
                applyFilters({ hasRera: e.target.checked ? 'true' : '' });
              }}
              color="primary"
            />
          }
          label={
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              RERA Disclosed Only
            </Typography>
          }
        />

        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={() => {
            applyFilters();
            setMobileFilterOpen(false);
          }}
          sx={{ mt: 1, borderRadius: 2, fontWeight: 700 }}
        >
          Apply Filters
        </Button>
      </Stack>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, flexGrow: 1 }}>
        {/* Top Search & Filter Bar */}
        <Paper sx={{ p: 2, mb: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={8} md={9}>
              <AddressAutocomplete
                size="small"
                label=""
                placeholder="Search localities, projects, or keywords across India..."
                value={queryText}
                onChange={(val) => setQueryText(val)}
                onAddressSelect={(geo) => {
                  const placeText = geo.locality || geo.addressLine || geo.city;
                  setQueryText(placeText);
                  applyFilters({ q: placeText, city: geo.city || city });
                }}
                onKeyDown={(e) => e.key === 'Enter' && applyFilters({ q: queryText })}
                helperText=""
                showGpsButton={true}
              />
            </Grid>

            <Grid item xs={6} sm={2} md={1.5}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={() => applyFilters({ q: queryText })}
                sx={{ height: 40, fontWeight: 600, borderRadius: 2 }}
              >
                Search
              </Button>
            </Grid>

            <Grid item xs={6} sm={2} md={1.5} sx={{ display: { md: 'none' } }}>
              <Button
                variant="outlined"
                color="primary"
                fullWidth
                startIcon={<FilterListIcon />}
                onClick={() => setMobileFilterOpen(true)}
                sx={{ height: 40, borderRadius: 2 }}
              >
                Filters
              </Button>
            </Grid>
          </Grid>
        </Paper>

        <Grid container spacing={4}>
          {/* Desktop Filter Sidebar */}
          <Grid item md={3.5} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Paper
              sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                position: 'sticky',
                top: 88,
              }}
            >
              {renderFilterPanel()}
            </Paper>
          </Grid>

          {/* Results Column */}
          <Grid item xs={12} md={8.5}>
            {/* Header: Count & Sort */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 3,
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  Properties for {purpose === 'RENT' ? 'Rent' : 'Sale'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Showing {properties.length} of {meta.total} properties
                  {city ? ` in ${city}` : ' across India'}
                </Typography>
              </Box>

              <TextField
                select
                size="small"
                label="Sort By"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  applyFilters({ sort: e.target.value });
                }}
                sx={{ minWidth: 180 }}
              >
                {SORT_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            {/* Results Grid / Loading / Error / Empty */}
            {loading ? (
              <PropertyGridSkeleton count={6} />
            ) : error ? (
              <ErrorShell
                title="Could not load properties"
                message={error.message}
                code={error.code}
                onRetry={fetchProperties}
              />
            ) : properties.length === 0 ? (
              <EmptyState
                title="No properties match your search"
                description="Try loosening your price range, clearing specific filters, or searching in an adjacent locality."
                actionLabel="Reset All Filters"
                onAction={handleResetFilters}
              />
            ) : (
              <>
                <Grid container spacing={3}>
                  {properties.map((prop) => (
                    <Grid item xs={12} sm={6} key={prop.id}>
                      <PropertyCard property={prop} />
                    </Grid>
                  ))}
                </Grid>

                {meta.totalPages > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
                    <Pagination
                      count={meta.totalPages}
                      page={meta.page}
                      onChange={handlePageChange}
                      color="primary"
                      size="large"
                      shape="rounded"
                    />
                  </Box>
                )}
              </>
            )}
          </Grid>
        </Grid>
      </Container>

      {/* Mobile Filter Drawer */}
      <Drawer
        anchor="bottom"
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        PaperProps={{
          sx: {
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            maxHeight: '85vh',
          },
        }}
      >
        {renderFilterPanel()}
      </Drawer>

      <Footer />
    </Box>
  );
}

export default function PropertiesSearchPage() {
  return (
    <Suspense fallback={<PropertyGridSkeleton />}>
      <SearchResultsContent />
    </Suspense>
  );
}
