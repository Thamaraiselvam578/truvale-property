'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HistoryEduOutlinedIcon from '@mui/icons-material/HistoryEduOutlined';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import EmptyState from '@/components/feedback/EmptyState';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';

const ACTION_COLORS = {
  PROPERTY_MODERATION: 'primary',
  REPORT_FILED: 'warning',
  REPORT_RESOLVED: 'success',
  AUTH_LOGIN: 'info',
  AUTH_LOGOUT: 'default',
};

export default function AdminAuditLogsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

    async function fetchLogs() {
      try {
        setLoading(true);
        const res = await apiClient('/admin/audit-logs?limit=50');
        setLogs(res.data || []);
      } catch (err) {
        setError(err.message || 'Could not load system audit logs.');
      } finally {
        setLoading(false);
      }
    }

    if (user && (user.role === 'MODERATOR' || user.role === 'ADMIN')) {
      fetchLogs();
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1, textAlign: 'center' }}>
          <CircularProgress color="primary" />
          <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
            Loading audit trail...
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1 }}>
            <HistoryEduOutlinedIcon sx={{ fontSize: 28, color: 'primary.main' }} />
            <Typography variant="h2" sx={{ fontWeight: 800 }}>
              Append-Only System Audit Trail
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Immutable chronological ledger documenting every moderation review, status transition, and administrative decision.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {logs.length === 0 ? (
          <EmptyState
            title="No audit entries logged yet"
            message="Audit logs will record automatically whenever moderation decisions or report resolutions are executed."
            actionLabel="Return to Desk"
            actionHref="/admin"
          />
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Timestamp (IST)</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Action</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Actor / Role</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Entity</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Audit Details / Reason</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => {
                  let parsedMeta = null;
                  try {
                    parsedMeta = log.metadataJson ? JSON.parse(log.metadataJson) : null;
                  } catch {
                    parsedMeta = null;
                  }

                  const actionColor = ACTION_COLORS[log.action] || 'default';

                  return (
                    <TableRow key={log.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {new Date(log.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'short',
                            timeStyle: 'medium',
                          })}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={log.action}
                          size="small"
                          color={actionColor}
                          sx={{ fontWeight: 700, fontSize: '0.65rem', fontFamily: 'monospace' }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {log.user?.profile?.displayName || log.user?.email || 'System / Anonymous'}
                        </Typography>
                        {log.user?.role && (
                          <Chip
                            label={log.user.role}
                            size="small"
                            variant="outlined"
                            sx={{ height: 18, fontSize: '0.6rem', mt: 0.25 }}
                          />
                        )}
                      </TableCell>

                      <TableCell>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                          {log.entityType}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {log.entityId ? log.entityId.slice(-8) : '—'}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ maxWidth: 360 }}>
                        {parsedMeta ? (
                          <Box sx={{ fontSize: '0.75rem', fontFamily: 'monospace', bgcolor: 'rgba(0,0,0,0.03)', p: 1, borderRadius: 1 }}>
                            {parsedMeta.decision && (
                              <div><strong>Decision:</strong> {parsedMeta.decision}</div>
                            )}
                            {parsedMeta.reason && (
                              <div><strong>Reason:</strong> {parsedMeta.reason}</div>
                            )}
                            {parsedMeta.notes && (
                              <div><strong>Notes:</strong> {parsedMeta.notes}</div>
                            )}
                            {parsedMeta.reasonCategory && (
                              <div><strong>Category:</strong> {parsedMeta.reasonCategory}</div>
                            )}
                            {parsedMeta.description && (
                              <div><strong>Description:</strong> {parsedMeta.description}</div>
                            )}
                          </Box>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            {log.metadataJson || 'No metadata'}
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

      <Footer />
    </Box>
  );
}
