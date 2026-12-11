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
import CircularProgress from '@mui/material/CircularProgress';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import HistoryEduOutlinedIcon from '@mui/icons-material/HistoryEduOutlined';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';

export default function AdminOverviewPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    pendingListings: 0,
    activeListings: 0,
    unresolvedReports: 0,
    recentAudits: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/admin/login');
        return;
      }
      if (user.role !== 'MODERATOR' && user.role !== 'ADMIN') {
        router.push('/dashboard');
        return;
      }
    }

    async function loadStats() {
      try {
        setLoading(true);
        const [pendingRes, activeRes, reportsRes, auditRes] = await Promise.all([
          apiClient('/admin/listings?status=PENDING_REVIEW&limit=1'),
          apiClient('/admin/listings?status=PUBLISHED&limit=1'),
          apiClient('/admin/reports?resolved=false&limit=1'),
          apiClient('/admin/audit-logs?limit=5'),
        ]);

        setStats({
          pendingListings: pendingRes.meta?.total || 0,
          activeListings: activeRes.meta?.total || 0,
          unresolvedReports: reportsRes.meta?.total || 0,
          recentAudits: auditRes.meta?.total || 0,
        });
      } catch (err) {
        console.error('Failed to load admin metrics:', err);
      } finally {
        setLoading(false);
      }
    }

    if (user && (user.role === 'MODERATOR' || user.role === 'ADMIN')) {
      loadStats();
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1, textAlign: 'center' }}>
          <CircularProgress color="primary" />
          <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
            Loading Moderation Desk...
          </Typography>
        </Container>
        <Footer />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
        {/* Welcome Bar */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <ShieldOutlinedIcon sx={{ fontSize: 32, color: 'primary.main' }} />
              <Typography variant="h2" sx={{ fontWeight: 800 }}>
                Moderation &amp; Trust Desk
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Signed in as <strong>{user?.profile?.displayName || user?.email}</strong> ({user?.role})
            </Typography>
          </Box>

          <Chip
            label="Internal Authority Portal"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        </Box>

        {/* Metric Cards Grid */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          {/* Pending Listings Queue */}
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
                border: '1px solid',
                borderColor: stats.pendingListings > 0 ? 'warning.main' : 'divider',
                bgcolor: stats.pendingListings > 0 ? 'rgba(237, 108, 2, 0.04)' : 'background.paper',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  PENDING REVIEW
                </Typography>
                <RateReviewOutlinedIcon color="warning" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'warning.dark' }}>
                {stats.pendingListings}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Awaiting evidence check
              </Typography>
            </Paper>
          </Grid>

          {/* Active Listings */}
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  PUBLISHED LISTINGS
                </Typography>
                <HomeWorkOutlinedIcon color="primary" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main' }}>
                {stats.activeListings}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Live &amp; verified on marketplace
              </Typography>
            </Paper>
          </Grid>

          {/* Unresolved Reports */}
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
                border: '1px solid',
                borderColor: stats.unresolvedReports > 0 ? 'error.main' : 'divider',
                bgcolor: stats.unresolvedReports > 0 ? 'rgba(211, 47, 47, 0.04)' : 'background.paper',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  UNRESOLVED REPORTS
                </Typography>
                <ReportProblemOutlinedIcon color="error" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'error.main' }}>
                {stats.unresolvedReports}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Community abuse flags
              </Typography>
            </Paper>
          </Grid>

          {/* System Audit Trail */}
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  AUDIT LOGS
                </Typography>
                <HistoryEduOutlinedIcon color="primary" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'text.primary' }}>
                {stats.recentAudits}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Append-only ledger entries
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Section Navigation Cards */}
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
          Moderation Operations
        </Typography>

        <Grid container spacing={3}>
          {/* Listings Queue Card */}
          <Grid item xs={12} md={4}>
            <Paper
              sx={{
                p: 3.5,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <RateReviewOutlinedIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1.5 }} />
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  Listings Queue
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Audit newly submitted listings, review RERA state credentials, approve or reject with mandatory written reasons.
                </Typography>
              </Box>
              <Link href="/admin/listings" style={{ textDecoration: 'none' }}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  endIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: 2, fontWeight: 700 }}
                >
                  Open Review Queue ({stats.pendingListings})
                </Button>
              </Link>
            </Paper>
          </Grid>

          {/* Reports Desk Card */}
          <Grid item xs={12} md={4}>
            <Paper
              sx={{
                p: 3.5,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <ReportProblemOutlinedIcon sx={{ fontSize: 40, color: 'error.main', mb: 1.5 }} />
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  Abuse Reports Desk
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Investigate user complaints about misleading prices, unauthorized agents, RERA non-compliance, and resolve flags.
                </Typography>
              </Box>
              <Link href="/admin/reports" style={{ textDecoration: 'none' }}>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  endIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: 2, fontWeight: 700 }}
                >
                  Manage Reports ({stats.unresolvedReports})
                </Button>
              </Link>
            </Paper>
          </Grid>

          {/* Immutable Audit Logs Card */}
          <Grid item xs={12} md={4}>
            <Paper
              sx={{
                p: 3.5,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <HistoryEduOutlinedIcon sx={{ fontSize: 40, color: 'primary.dark', mb: 1.5 }} />
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  Audit Trail
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Inspect immutable historical records of all moderation reviews, report resolutions, and listing state changes.
                </Typography>
              </Box>
              <Link href="/admin/audit-logs" style={{ textDecoration: 'none' }}>
                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                  endIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: 2, fontWeight: 700 }}
                >
                  View Audit Logs
                </Button>
              </Link>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      <Footer />
    </Box>
  );
}
