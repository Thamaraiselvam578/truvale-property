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
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import EmptyState from '@/components/feedback/EmptyState';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';

const STATUS_CONFIG = {
  NEW: { label: 'New Lead', color: 'info' },
  CONTACTED: { label: 'Contacted', color: 'primary' },
  VISIT_SCHEDULED: { label: 'Visit Scheduled', color: 'warning' },
  CLOSED: { label: 'Closed / Deal Done', color: 'success' },
  SPAM: { label: 'Spam / Invalid', color: 'default' },
};

export default function EnquiriesDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tabIndex, setTabIndex] = useState(0); // 0: Received Leads, 1: Sent Enquiries
  const [enquiries, setEnquiries] = useState({ received: [], sent: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
      return;
    }

    async function fetchEnquiries() {
      try {
        setLoading(true);
        const res = await apiClient('/me/enquiries');
        setEnquiries(res.data || { received: [], sent: [] });
      } catch (err) {
        setError(err.message || 'Could not load enquiries.');
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchEnquiries();
    }
  }, [user, authLoading, router]);

  const handleStatusChange = async (enquiryId, newStatus) => {
    try {
      await apiClient(`/enquiries/${enquiryId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });

      // Update state locally
      setEnquiries((prev) => ({
        ...prev,
        received: prev.received.map((item) =>
          item.id === enquiryId ? { ...item, status: newStatus } : item
        ),
      }));

      setActionSuccess(`Status updated to ${STATUS_CONFIG[newStatus]?.label || newStatus}.`);
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update enquiry status.');
    }
  };

  if (authLoading || loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1, textAlign: 'center' }}>
          <CircularProgress color="primary" />
          <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
            Loading your inquiries &amp; leads...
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
        {/* Navigation Breadcrumb */}
        <Box sx={{ mb: 3 }}>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <Button startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', fontWeight: 600, pl: 0 }}>
              Back to Dashboard
            </Button>
          </Link>
          <Typography variant="h2" sx={{ fontWeight: 800, mt: 1 }}>
            Inquiries &amp; Leads
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage buyer enquiries on your properties and track the status of enquiries you sent.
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
              label={`Received Leads (${enquiries.received?.length || 0})`}
              sx={{ fontWeight: 700, textTransform: 'none', py: 2 }}
            />
            <Tab
              label={`My Sent Inquiries (${enquiries.sent?.length || 0})`}
              sx={{ fontWeight: 700, textTransform: 'none', py: 2 }}
            />
          </Tabs>
        </Paper>

        {/* TAB 0: Received Leads (For Property Owners / Sellers) */}
        {tabIndex === 0 && (
          <>
            {enquiries.received?.length === 0 ? (
              <EmptyState
                title="No leads received yet"
                message={
                  isOwner
                    ? "When prospective buyers or tenants express interest in your listings, their verified contact details and messages will appear here."
                    : "You do not have any active listings. Post a property listing to receive buyer leads."
                }
                actionLabel={isOwner ? "View My Listings" : "Post a Property"}
                actionHref={isOwner ? "/dashboard/properties" : "/dashboard/properties/new"}
              />
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Property</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Buyer Details</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Message</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Lead Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {enquiries.received.map((lead) => (
                      <TableRow key={lead.id} hover>
                        <TableCell>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {lead.property?.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {lead.property?.address?.locality}, {lead.property?.address?.city}
                          </Typography>
                          <Link
                            href={`/properties/${lead.property?.slug}`}
                            target="_blank"
                            style={{ textDecoration: 'none', color: '#0D7C66', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, marginTop: 4 }}
                          >
                            View Listing <LaunchOutlinedIcon sx={{ fontSize: 12 }} />
                          </Link>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {lead.name}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                            <PhoneOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                              +91 {lead.phone}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                            <MailOutlineIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                              {lead.email}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell sx={{ maxWidth: 280 }}>
                          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                            &ldquo;{lead.message}&rdquo;
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Select
                            size="small"
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                            sx={{
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              height: 32,
                              bgcolor: 'background.paper',
                            }}
                          >
                            <MenuItem value="NEW">New Lead</MenuItem>
                            <MenuItem value="CONTACTED">Contacted</MenuItem>
                            <MenuItem value="VISIT_SCHEDULED">Visit Scheduled</MenuItem>
                            <MenuItem value="CLOSED">Closed / Deal Done</MenuItem>
                            <MenuItem value="SPAM">Mark as Spam</MenuItem>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}

        {/* TAB 1: Sent Enquiries (For Buyers) */}
        {tabIndex === 1 && (
          <>
            {enquiries.sent?.length === 0 ? (
              <EmptyState
                title="No inquiries sent yet"
                message="Browse listings and send an enquiry to connect with verified property owners and sellers directly."
                actionLabel="Explore Properties"
                actionHref="/properties"
              />
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Property</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>My Message</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date Sent</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {enquiries.sent.map((enq) => {
                      const cfg = STATUS_CONFIG[enq.status] || { label: enq.status, color: 'default' };
                      return (
                        <TableRow key={enq.id} hover>
                          <TableCell>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                              {enq.property?.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {enq.property?.address?.locality}, {enq.property?.address?.city}
                            </Typography>
                            <Link
                              href={`/properties/${enq.property?.slug}`}
                              style={{ textDecoration: 'none', color: '#0D7C66', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, marginTop: 4 }}
                            >
                              View Property <LaunchOutlinedIcon sx={{ fontSize: 12 }} />
                            </Link>
                          </TableCell>

                          <TableCell sx={{ maxWidth: 320 }}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                              &ldquo;{enq.message}&rdquo;
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(enq.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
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
