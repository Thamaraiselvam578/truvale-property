'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';

export default function DashboardOverviewPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
      return;
    }

    if (!authLoading && user && (user.role === 'ADMIN' || user.role === 'MODERATOR')) {
      router.push('/admin');
      return;
    }

    async function loadStats() {
      try {
        const res = await apiClient('/properties/mine');
        setProperties(res.data || []);
      } catch {
        // Fallback gracefully
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      loadStats();
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 6, flexGrow: 1 }}>
          <Typography variant="h5">Loading dashboard...</Typography>
        </Container>
        <Footer />
      </Box>
    );
  }

  const activeCount = properties.filter((p) => p.status === 'PUBLISHED').length;
  const pendingCount = properties.filter((p) => p.status === 'PENDING_REVIEW').length;
  const draftCount = properties.filter((p) => p.status === 'DRAFT').length;
  const totalViews = properties.reduce((acc, p) => acc + (p.viewsCount || 0), 0);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
        {/* Welcome Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h2" sx={{ fontWeight: 800 }}>
              Hello, {user?.profile?.displayName || 'Partner'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Typography variant="body2" color="text.secondary">
                {user?.email}
              </Typography>
              <Chip
                label={user?.role?.replace('_', ' ')}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ height: 20, fontSize: '0.65rem' }}
              />
            </Box>
          </Box>

          <Link href="/dashboard/properties/new" style={{ textDecoration: 'none' }}>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<AddCircleOutlineIcon />}
              sx={{ borderRadius: 2, fontWeight: 700 }}
            >
              Post New Property
            </Button>
          </Link>
        </Box>

        {/* Metric Cards Grid */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Active Listings
                </Typography>
                <HomeWorkOutlinedIcon color="primary" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main' }}>
                {activeCount}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Live &amp; searchable
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Under Review
                </Typography>
                <Typography variant="h6" color="warning.main">⏳</Typography>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'warning.main' }}>
                {pendingCount}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Awaiting desk audit
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Draft Listings
                </Typography>
                <Typography variant="h6" color="text.secondary">📝</Typography>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'text.secondary' }}>
                {draftCount}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Ready to complete &amp; submit
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Total Impressions
                </Typography>
                <VisibilityOutlinedIcon color="primary" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.dark' }}>
                {totalViews}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Verified views
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Quick Nav Row */}
        <Paper sx={{ p: 3, borderRadius: 3, mb: 5, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Quick Actions
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" useFlexGap>
            <Link href="/dashboard/properties" style={{ textDecoration: 'none' }}>
              <Button variant="outlined" color="primary" startIcon={<HomeWorkOutlinedIcon />}>
                Manage My Properties ({properties.length})
              </Button>
            </Link>
            <Link href="/dashboard/enquiries" style={{ textDecoration: 'none' }}>
              <Button variant="outlined" color="primary" startIcon={<MailOutlineIcon />}>
                Inquiries &amp; Leads
              </Button>
            </Link>
            <Link href="/dashboard/visits" style={{ textDecoration: 'none' }}>
              <Button variant="outlined" color="primary" startIcon={<CalendarMonthOutlinedIcon />}>
                Site Visits
              </Button>
            </Link>
            <Link href="/dashboard/saved" style={{ textDecoration: 'none' }}>
              <Button variant="outlined" color="primary" startIcon={<FavoriteBorderIcon />}>
                Saved Properties
              </Button>
            </Link>
            <Link href="/dashboard/properties/new" style={{ textDecoration: 'none' }}>
              <Button variant="contained" color="secondary" sx={{ bgcolor: '#D4A853', color: '#1A1A1A', fontWeight: 700 }}>
                Post Another Listing
              </Button>
            </Link>
          </Stack>
        </Paper>
      </Container>

      <Footer />
    </Box>
  );
}
