'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import EmptyState from '@/components/feedback/EmptyState';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';

const STATUS_CONFIG = {
  PENDING: { label: 'Pending Review', color: 'warning' },
  CONFIRMED: { label: 'Confirmed', color: 'success' },
  DECLINED: { label: 'Declined', color: 'error' },
  COMPLETED: { label: 'Completed', color: 'info' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
};

export default function VisitsDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tabIndex, setTabIndex] = useState(0); // 0: Received Visit Requests, 1: Sent / Requested Visits
  const [visits, setVisits] = useState({ received: [], sent: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
      return;
    }

    async function fetchVisits() {
      try {
        setLoading(true);
        const res = await apiClient('/me/visits');
        setVisits(res.data || { received: [], sent: [] });
      } catch (err) {
        setError(err.message || 'Could not load visits.');
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchVisits();
    }
  }, [user, authLoading, router]);

  const handleRespond = async (visitId, status) => {
    try {
      await apiClient(`/visits/${visitId}/respond`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      setVisits((prev) => ({
        ...prev,
        received: prev.received.map((v) =>
          v.id === visitId ? { ...v, status } : v
        ),
      }));

      setActionSuccess(`Visit appointment marked as ${status}.`);
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update visit status.');
    }
  };

  if (authLoading || loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1, textAlign: 'center' }}>
          <CircularProgress color="primary" />
          <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
            Loading your visit schedules...
          </Typography>
        </Container>
        <Footer />
      </Box>
    );
  }

  const isOwner = user?.role === 'OWNER' || user?.role === 'AGENT' || user?.role === 'BUILDER' || user?.role === 'ADMIN';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, flexGrow: 1 }}>
        <Box sx={{ mb: 3 }}>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <Button startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', fontWeight: 600, pl: 0 }}>
              Back to Dashboard
            </Button>
          </Link>
          <Typography variant="h2" sx={{ fontWeight: 800, mt: 1 }}>
            Property Viewing Appointments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage physical property inspections, confirm time slots, and prevent double-booking.
          </Typography>
        </Box>

        {actionSuccess && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setActionSuccess(null)}>
            {actionSuccess}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Tab Controls */}
        <Paper sx={{ mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Tabs
            value={tabIndex}
            onChange={(_, val) => setTabIndex(val)}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab
              label={`Received Requests (${visits.received?.length || 0})`}
              sx={{ fontWeight: 700, textTransform: 'none', py: 2 }}
            />
            <Tab
              label={`My Scheduled Visits (${visits.sent?.length || 0})`}
              sx={{ fontWeight: 700, textTransform: 'none', py: 2 }}
            />
          </Tabs>
        </Paper>

        {/* TAB 0: Received Visit Requests (For Property Owners) */}
        {tabIndex === 0 && (
          <>
            {visits.received?.length === 0 ? (
              <EmptyState
                title="No visit requests yet"
                message={
                  isOwner
                    ? "When potential buyers schedule in-person site visits for your listings, requests will appear here for your confirmation."
                    : "You do not have any listings yet. Post a property listing to receive visit requests."
                }
                actionLabel={isOwner ? "View My Properties" : "Post a Property"}
                actionHref={isOwner ? "/dashboard/properties" : "/dashboard/properties/new"}
              />
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Property</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Buyer Details</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date &amp; Time Slot</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Notes</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status / Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visits.received.map((visit) => {
                      const cfg = STATUS_CONFIG[visit.status] || { label: visit.status, color: 'default' };
                      return (
                        <TableRow key={visit.id} hover>
                          <TableCell>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                              {visit.property?.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {visit.property?.address?.locality}, {visit.property?.address?.city}
                            </Typography>
                            <Link
                              href={`/properties/${visit.property?.slug}`}
                              target="_blank"
                              style={{ textDecoration: 'none', color: '#0D7C66', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, marginTop: 4 }}
                            >
                              View Listing <LaunchOutlinedIcon sx={{ fontSize: 12 }} />
                            </Link>
                          </TableCell>

                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {visit.buyer?.profile?.displayName || 'Prospective Buyer'}
                            </Typography>
                            <Typography variant="caption" sx={{ fontFamily: 'monospace', display: 'block', mt: 0.5 }}>
                              +91 {visit.buyer?.phone || 'Not provided'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {visit.buyer?.email}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                              <CalendarMonthOutlinedIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {new Date(visit.visitDate).toLocaleDateString('en-IN', {
                                  weekday: 'short',
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                              <AccessTimeOutlinedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                {visit.timeSlot}
                              </Typography>
                            </Box>
                          </TableCell>

                          <TableCell sx={{ maxWidth: 220 }}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                              {visit.notes || '—'}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            {visit.status === 'PENDING' ? (
                              <Stack direction="row" spacing={1}>
                                <Button
                                  variant="contained"
                                  color="success"
                                  size="small"
                                  startIcon={<CheckCircleOutlineIcon />}
                                  onClick={() => handleRespond(visit.id, 'CONFIRMED')}
                                  sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                                >
                                  Confirm
                                </Button>
                                <Button
                                  variant="outlined"
                                  color="error"
                                  size="small"
                                  startIcon={<HighlightOffIcon />}
                                  onClick={() => handleRespond(visit.id, 'DECLINED')}
                                  sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                                >
                                  Decline
                                </Button>
                              </Stack>
                            ) : (
                              <Chip
                                label={cfg.label}
                                color={cfg.color}
                                size="small"
                                sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}

        {/* TAB 1: Sent / Requested Visits (For Buyers) */}
        {tabIndex === 1 && (
          <>
            {visits.sent?.length === 0 ? (
              <EmptyState
                title="No visits booked yet"
                message="When viewing properties, click 'Schedule Visit' on any property detail page to book a convenient time to tour."
                actionLabel="Explore Properties"
                actionHref="/properties"
              />
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Property</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date &amp; Time Slot</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>My Notes</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visits.sent.map((visit) => {
                      const cfg = STATUS_CONFIG[visit.status] || { label: visit.status, color: 'default' };
                      return (
                        <TableRow key={visit.id} hover>
                          <TableCell>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                              {visit.property?.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {visit.property?.address?.locality}, {visit.property?.address?.city}
                            </Typography>
                            <Link
                              href={`/properties/${visit.property?.slug}`}
                              style={{ textDecoration: 'none', color: '#0D7C66', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, marginTop: 4 }}
                            >
                              View Property <LaunchOutlinedIcon sx={{ fontSize: 12 }} />
                            </Link>
                          </TableCell>

                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                              <CalendarMonthOutlinedIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {new Date(visit.visitDate).toLocaleDateString('en-IN', {
                                  weekday: 'short',
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                              <AccessTimeOutlinedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                {visit.timeSlot}
                              </Typography>
                            </Box>
                          </TableCell>

                          <TableCell sx={{ maxWidth: 260 }}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                              {visit.notes || '—'}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              label={cfg.label}
                              color={cfg.color}
                              size="small"
                              sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}
      </Container>

      <Footer />
    </Box>
  );
}
