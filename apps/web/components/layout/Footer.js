import React from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import TerrainIcon from '@mui/icons-material/Terrain';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#0e1d17',
        color: '#E0E7E5',
        pt: { xs: 6, md: 8 },
        pb: 4,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        {/* Trust disclaimer banner */}
        <Alert
          severity="info"
          sx={{
            mb: 6,
            bgcolor: 'rgba(255, 255, 255, 0.05)',
            color: '#E0E7E5',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            '& .MuiAlert-icon': { color: '#81c784' },
          }}
        >
          <Typography variant="body2" sx={{ fontSize: '0.8125rem', lineHeight: 1.5 }}>
            <strong>Truevale Land Verification Notice:</strong> Land parcel dimensions, survey numbers, and municipal permissions are supplied by registered land owners and verified agencies. Buyers must inspect original revenue documents (Khata, RTC/Pahani, Patta, EC) and relevant State RERA approvals before initiating financial transactions.
          </Typography>
        </Alert>

        <Grid container spacing={4} sx={{ mb: 6 }}>
          {/* Column 1: Brand & Purpose */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.5,
                  bgcolor: '#1b5e20',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TerrainIcon sx={{ fontSize: 20 }} />
              </Box>
              <Typography variant="h6" sx={{ color: 'white', fontWeight: 900, letterSpacing: '-0.02em' }}>
                Truevale
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#A0B2AD', mb: 2, lineHeight: 1.6 }}>
              India-first verified land &amp; property exchange platform connecting verified land owners, developers, and investors directly with transparent geographic records and zero brokerage friction.
            </Typography>
            <Typography variant="caption" sx={{ color: '#7E918C', display: 'block' }}>
              Built for India • All prices in INR (₹) • Strict Geographic Hierarchy
            </Typography>
          </Grid>

          {/* Column 2: Popular Land Hubs */}
          <Grid item xs={6} sm={4} md={2}>
            <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 700, mb: 2 }}>
              Popular Regions
            </Typography>
            <Stack spacing={1}>
              <Link href="/properties?city=Bengaluru" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Bengaluru Land
              </Link>
              <Link href="/properties?city=Chennai" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Chennai Plots
              </Link>
              <Link href="/properties?city=Hyderabad" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Hyderabad Layouts
              </Link>
              <Link href="/properties?city=Pune" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Pune Farm Lands
              </Link>
              <Link href="/properties?city=Mysuru" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Mysuru Acreage
              </Link>
            </Stack>
          </Grid>

          {/* Column 3: Property Types */}
          <Grid item xs={6} sm={4} md={3}>
            <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 700, mb: 2 }}>
              Land &amp; Property Types
            </Typography>
            <Stack spacing={1}>
              <Link href="/properties?category=LAND_AGRICULTURAL" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Agricultural &amp; Farm Land
              </Link>
              <Link href="/properties?category=PLOT_RESIDENTIAL" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Residential Layouts &amp; Plots
              </Link>
              <Link href="/properties?category=PLOT_COMMERCIAL" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Commercial Highway Plots
              </Link>
              <Link href="/properties?category=VILLA,INDEPENDENT_HOUSE" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Villas &amp; Estates
              </Link>
              <Link href="/properties?category=APARTMENT" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Apartments &amp; Flats
              </Link>
            </Stack>
          </Grid>

          {/* Column 4: Trust & Legal */}
          <Grid item xs={12} sm={4} md={3}>
            <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 700, mb: 2 }}>
              Trust &amp; Governance
            </Typography>
            <Stack spacing={1}>
              <Link href="/about" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                About Truevale
              </Link>
              <Link href="/safety" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Land Verification &amp; RERA Guide
              </Link>
              <Link href="/terms" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Terms of Service
              </Link>
              <Link href="/privacy" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Privacy Policy (DPDP Act)
              </Link>
              <Link href="/report-abuse" style={{ color: '#A0B2AD', textDecoration: 'none', fontSize: '0.875rem' }}>
                Report Abuse &amp; Title Disputes
              </Link>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)', my: 3 }} />

        {/* Bottom copyright and demo disclaimer */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            textAlign: { xs: 'center', sm: 'left' },
          }}
        >
          <Typography variant="caption" sx={{ color: '#7E918C' }}>
            © 2026 Truevale. India&apos;s Premier Land &amp; Property Exchange.
          </Typography>
          <Typography variant="caption" sx={{ color: '#81c784' }}>
            100% Direct Land Owners • Zero Spam Brokerage • DPDP Act Compliant
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
