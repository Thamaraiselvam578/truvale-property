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
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import EmptyState from '@/components/feedback/EmptyState';
import { formatINR } from '@/lib/formatters';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';
import { ShieldOutlined } from '@mui/icons-material';

const STATUS_TABS = [
  { label: 'Pending Review', value: 'PENDING_REVIEW' },
  { label: 'Published / Live', value: 'PUBLISHED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Paused', value: 'PAUSED' },
  { label: 'All Listings', value: 'ALL' },
];

export default function AdminListingsQueuePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState('PENDING_REVIEW');
  const [search, setSearch] = useState('');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Review Dialog State
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [decision, setDecision] = useState('APPROVED');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState(null);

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

    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, currentTab, router]);

  async function fetchListings(keyword = search) {
    try {
      setLoading(true);
      setError(null);
      const queryParams = new URLSearchParams();
      if (currentTab !== 'ALL') {
        queryParams.set('status', currentTab);
      }
      if (keyword) {
        queryParams.set('search', keyword);
      }
      const res = await apiClient(`/admin/listings?${queryParams.toString()}`);
      setProperties(res.data || []);
    } catch (err) {
      setError(err.message || 'Could not load moderation listings.');
    } finally {
      setLoading(false);
    }
  }

  const handleOpenReview = (property) => {
    setSelectedProperty(property);
    setDecision('APPROVED');
    setReason(
      property.reraReference
        ? `Verified title details and RERA registration (${property.reraReference.registrationNumber}) on state portal.`
        : 'Reviewed property details and seller information.'
    );
    setNotes('');
    setReviewError(null);
    setReviewOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reason || reason.trim().length < 5) {
      setReviewError('A detailed reason (at least 5 characters) is required for auditability.');
      return;
    }

    setSubmitting(true);
    setReviewError(null);

    try {
      await apiClient(`/admin/listings/${selectedProperty.id}/review`, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          reason,
          notes,
        }),
      });

      setActionSuccess(`Listing "${selectedProperty.title}" successfully reviewed with decision: ${decision}.`);
      setReviewOpen(false);
      fetchListings();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      setReviewError(err.message || 'Failed to submit moderation review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || (loading && properties.length === 0)) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1, textAlign: 'center' }}>
          <CircularProgress color="primary" />
          <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
            Loading moderation queue...
          </Typography>
        </Container>
        <Footer />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, flexGrow: 1 }}>
        {/* Navigation Breadcrumb */}
        <Box sx={{ mb: 3 }}>
          <Link href="/admin" style={{ textDecoration: 'none' }}>
            <Button startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', fontWeight: 600, pl: 0 }}>
              Back to Desk Overview
            </Button>
          </Link>
          <Typography variant="h2" sx={{ fontWeight: 800, mt: 1 }}>
            Listing Moderation Queue
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Inspect submitted property credentials, verify RERA compliance, and enforce listing standards.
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

        {/* Filter Controls: Tabs & Search */}
        <Paper sx={{ mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <TextField
              size="small"
              placeholder="Search by title, city, locality, or RERA number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') fetchListings(e.target.value);
              }}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    onClick={() => fetchListings(search)}
                    sx={{ px: 2 }}
                  >
                    Search
                  </Button>
                ),
              }}
            />
          </Box>

          <Tabs
            value={currentTab}
            onChange={(_, val) => setCurrentTab(val)}
            indicatorColor="primary"
            textColor="primary"
            variant="scrollable"
            scrollButtons="auto"
          >
            {STATUS_TABS.map((tab) => (
              <Tab
                key={tab.value}
                label={tab.label}
                value={tab.value}
                sx={{ fontWeight: 700, textTransform: 'none', py: 1.75 }}
              />
            ))}
          </Tabs>
        </Paper>

        {/* Listings Table */}
        {properties.length === 0 ? (
          <EmptyState
            title="No listings in this queue"
            message={`There are currently no listings matching "${currentTab.replace('_', ' ')}".`}
            actionLabel="View All Listings"
            actionHref="#"
            onActionClick={() => setCurrentTab('ALL')}
          />
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Property</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Seller / Role</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Price &amp; Specs</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Land Proof (Patta / Chitta)</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: 'right' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {properties.map((prop) => (
                  <TableRow key={prop.id} hover>
                    <TableCell sx={{ maxWidth: 260 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {prop.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {prop.address?.locality ? `${prop.address.locality}, ` : ''}{prop.address?.city}, {prop.address?.state}
                      </Typography>
                      <Link
                        href={`/properties/${prop.slug}`}
                        target="_blank"
                        style={{ textDecoration: 'none', color: '#0D7C66', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, marginTop: 4 }}
                      >
                        Preview Listing <LaunchOutlinedIcon sx={{ fontSize: 12 }} />
                      </Link>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {prop.owner?.profile?.displayName || 'Direct Owner'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {prop.owner?.email}
                      </Typography>
                      <Chip
                        label={prop.owner?.role?.replace('_', ' ') || 'OWNER'}
                        size="small"
                        sx={{ mt: 0.5, height: 20, fontSize: '0.65rem', fontWeight: 600 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        {formatINR(prop.price)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {prop.builtUpArea || prop.carpetArea || prop.plotArea || '—'} {prop.areaUnit}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {prop.category?.replace('_', ' ')} • {prop.purpose}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ maxWidth: 240 }}>
                      {prop.landProofNumber ? (
                        <Box sx={{ mb: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#1b5e20' }}>
                            <ShieldOutlined sx={{ fontSize: 15 }} />
                            <Typography variant="caption" sx={{ fontWeight: 800 }}>
                              {prop.landProofType || 'PATTA'}: {prop.landProofNumber}
                            </Typography>
                          </Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.72rem' }}>
                            Reg. Name: <strong>{prop.registeredOwnerName || '—'}</strong>
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                          No Patta/Chitta recorded
                        </Typography>
                      )}

                      {prop.reraReference && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'primary.dark' }}>
                          <VerifiedUserOutlinedIcon sx={{ fontSize: 14 }} />
                          <Typography variant="caption" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                            RERA: {prop.reraReference.registrationNumber}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={prop.status.replace('_', ' ')}
                        size="small"
                        color={
                          prop.status === 'PUBLISHED'
                            ? 'success'
                            : prop.status === 'PENDING_REVIEW'
                              ? 'warning'
                              : prop.status === 'REJECTED'
                                ? 'error'
                                : 'default'
                        }
                        sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                      />
                    </TableCell>

                    <TableCell sx={{ textAlign: 'right' }}>
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() => handleOpenReview(prop)}
                        sx={{ fontWeight: 700, borderRadius: 2 }}
                      >
                        Review
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>

      {/* Moderation Review Modal */}
      <Dialog open={reviewOpen} onClose={() => setReviewOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Audit &amp; Moderation Review</DialogTitle>
        <DialogContent dividers>
          {selectedProperty && (
            <Box component="form" onSubmit={handleSubmitReview}>
              {reviewError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {reviewError}
                </Alert>
              )}

              <Typography variant="body2" sx={{ mb: 1 }}>
                Listing: <strong>{selectedProperty.title}</strong>
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Owner: {selectedProperty.owner?.profile?.displayName} ({selectedProperty.owner?.email}) • Current Status: <strong>{selectedProperty.status}</strong>
              </Typography>

              {selectedProperty.landProofNumber && (
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    mb: 2.5,
                    borderRadius: 2,
                    bgcolor: 'rgba(27, 94, 32, 0.05)',
                    border: '1px solid rgba(27, 94, 32, 0.25)',
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#1b5e20', display: 'block', mb: 0.5 }}>
                    GOVERNMENT LAND TITLE PROOF (PATTA / CHITTA)
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {selectedProperty.landProofType || 'PATTA'} No: <strong>{selectedProperty.landProofNumber}</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Registered Titleholder: <strong>{selectedProperty.registeredOwnerName || '—'}</strong>
                  </Typography>
                </Paper>
              )}

              <TextField
                select
                fullWidth
                size="small"
                label="Review Decision"
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                sx={{ mb: 2.5 }}
              >
                <MenuItem value="APPROVED">APPROVE (Publish listing to marketplace)</MenuItem>
                <MenuItem value="CHANGES_REQUESTED">REQUEST CHANGES (Send back to Draft with instructions)</MenuItem>
                <MenuItem value="REJECTED">REJECT (Flag as non-compliant or fraudulent)</MenuItem>
                <MenuItem value="PAUSED">PAUSE (Temporarily hide listing from search)</MenuItem>
              </TextField>

              <TextField
                fullWidth
                required
                multiline
                rows={3}
                label="Reason for Decision (Visible to Owner & Auditable)"
                placeholder="State specific evidence, title checks, or missing documents..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                sx={{ mb: 2.5 }}
                helperText="Mandatory reasoned explanation recorded in immutable audit logs."
              />

              <TextField
                fullWidth
                multiline
                rows={2}
                label="Internal Moderator Notes (Desk-only)"
                placeholder="Optional notes for moderator team..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setReviewOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSubmitReview}
            variant="contained"
            color={decision === 'APPROVED' ? 'success' : decision === 'REJECTED' ? 'error' : 'primary'}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{ fontWeight: 700 }}
          >
            Confirm Decision: {decision}
          </Button>
        </DialogActions>
      </Dialog>

      <Footer />
    </Box>
  );
}
