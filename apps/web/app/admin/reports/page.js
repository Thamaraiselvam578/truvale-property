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
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import EmptyState from '@/components/feedback/EmptyState';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';

const REASON_CONFIG = {
  PRICE_MISMATCH: { label: 'Price Mismatch', color: 'warning' },
  UNAUTHORIZED_BROKER: { label: 'Unauthorized Broker / Fake Owner', color: 'error' },
  ALREADY_SOLD: { label: 'Already Sold / Unavailable', color: 'info' },
  RERA_FRAUD: { label: 'RERA Fraud / Missing Registration', color: 'error' },
  SPAM: { label: 'Spam / Duplicate', color: 'default' },
  OTHER: { label: 'Other Violation', color: 'default' },
};

export default function AdminReportsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tabIndex, setTabIndex] = useState(0); // 0: Unresolved, 1: Resolved
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Resolve Dialog State
  const [resolveOpen, setResolveOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, tabIndex, router]);

  async function fetchReports() {
    try {
      setLoading(true);
      setError(null);
      const isResolved = tabIndex === 1;
      const res = await apiClient(`/admin/reports?resolved=${isResolved}`);
      setReports(res.data || []);
    } catch (err) {
      setError(err.message || 'Could not load abuse reports.');
    } finally {
      setLoading(false);
    }
  }

  const handleOpenResolve = (report) => {
    setSelectedReport(report);
    setResolutionNotes('');
    setResolveOpen(true);
  };

  const handleConfirmResolve = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient(`/admin/reports/${selectedReport.id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({
          resolved: true,
          notes: resolutionNotes,
        }),
      });

      setActionSuccess(`Report on "${selectedReport.property?.title}" has been resolved.`);
      setResolveOpen(false);
      fetchReports();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to resolve report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || (loading && reports.length === 0)) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1, textAlign: 'center' }}>
          <CircularProgress color="primary" />
          <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
            Loading abuse reports desk...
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
        <Box sx={{ mb: 3 }}>
          <Link href="/admin" style={{ textDecoration: 'none' }}>
            <Button startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', fontWeight: 600, pl: 0 }}>
              Back to Desk Overview
            </Button>
          </Link>
          <Typography variant="h2" sx={{ fontWeight: 800, mt: 1 }}>
            Abuse &amp; Quality Reports Desk
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Investigate community flags concerning inaccurate pricing, impersonation, or fake RERA claims.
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
            <Tab label="Pending Reports" sx={{ fontWeight: 700, textTransform: 'none', py: 2 }} />
            <Tab label="Resolved History" sx={{ fontWeight: 700, textTransform: 'none', py: 2 }} />
          </Tabs>
        </Paper>

        {/* Reports Table */}
        {reports.length === 0 ? (
          <EmptyState
            title={tabIndex === 0 ? "No open abuse reports" : "No resolved reports yet"}
            message={tabIndex === 0 ? "Clean queue! There are no pending community flags requiring investigation." : "Resolved reports will be archived here."}
            actionLabel="Return to Moderation"
            actionHref="/admin/listings"
          />
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Flagged Property</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Violation Category</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Report Details</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Date Filed</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: 'right' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reports.map((rep) => {
                  const cfg = REASON_CONFIG[rep.reasonCategory] || { label: rep.reasonCategory, color: 'default' };
                  return (
                    <TableRow key={rep.id} hover>
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {rep.property?.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Owner: {rep.property?.owner?.profile?.displayName || 'Direct Owner'} ({rep.property?.status})
                        </Typography>
                        <Link
                          href={`/properties/${rep.property?.slug}`}
                          target="_blank"
                          style={{ textDecoration: 'none', color: '#0D7C66', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, marginTop: 4 }}
                        >
                          View Listing <LaunchOutlinedIcon sx={{ fontSize: 12 }} />
                        </Link>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={cfg.label}
                          color={cfg.color}
                          size="small"
                          sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                        />
                      </TableCell>

                      <TableCell sx={{ maxWidth: 300 }}>
                        <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                          &ldquo;{rep.description}&rdquo;
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                          Filed by: {rep.reporter?.profile?.displayName || 'Anonymous Guest'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(rep.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={rep.resolved ? 'Resolved' : 'Investigation Pending'}
                          size="small"
                          color={rep.resolved ? 'success' : 'warning'}
                          sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                        />
                      </TableCell>

                      <TableCell sx={{ textAlign: 'right' }}>
                        {!rep.resolved ? (
                          <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            startIcon={<CheckCircleOutlineIcon />}
                            onClick={() => handleOpenResolve(rep)}
                            sx={{ fontWeight: 700, borderRadius: 2 }}
                          >
                            Resolve
                          </Button>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            Archived
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>

      {/* Resolve Dialog */}
      <Dialog open={resolveOpen} onClose={() => setResolveOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Resolve Abuse Report</DialogTitle>
        <DialogContent dividers>
          {selectedReport && (
            <Box component="form" onSubmit={handleConfirmResolve}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Property: <strong>{selectedReport.property?.title}</strong>
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Category: {selectedReport.reasonCategory} • Description: &ldquo;{selectedReport.description}&rdquo;
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Resolution Notes"
                placeholder="Detail corrective action taken, e.g. owner contacted, price corrected..."
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setResolveOpen(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmResolve}
            variant="contained"
            color="success"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{ fontWeight: 700 }}
          >
            Mark as Resolved
          </Button>
        </DialogActions>
      </Dialog>

      <Footer />
    </Box>
  );
}
