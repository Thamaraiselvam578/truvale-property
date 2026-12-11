'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Alert from '@mui/material/Alert';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import PublishIcon from '@mui/icons-material/Publish';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import EmptyState from '@/components/feedback/EmptyState';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';
import { formatINR } from '@/lib/formatters';

export default function MyPropertiesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const loadProperties = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient('/properties/mine');
      setProperties(res.data || []);
    } catch {
      // Handle gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
      return;
    }

    if (user) {
      loadProperties();
    }
  }, [user, authLoading, router, loadProperties]);

  const handleSubmitReview = async (id) => {
    try {
      await apiClient(`/properties/${id}/submit`, { method: 'POST' });
      setNotice('Property submitted for review. Our moderation desk will audit it within 24 hours.');
      loadProperties();
    } catch (err) {
      setNotice(err.message || 'Failed to submit property.');
    }
  };

  const handleTogglePause = async (id) => {
    try {
      const res = await apiClient(`/properties/${id}/pause`, { method: 'POST' });
      setNotice(res.meta?.message || 'Property status updated.');
      loadProperties();
    } catch (err) {
      setNotice(err.message || 'Failed to update property status.');
    }
  };

  const renderStatusChip = (status) => {
    const statusConfig = {
      PUBLISHED: { label: 'Live / Published', color: 'success' },
      PENDING_REVIEW: { label: 'Under Review', color: 'warning' },
      DRAFT: { label: 'Draft', color: 'default' },
      PAUSED: { label: 'Paused', color: 'info' },
      ARCHIVED: { label: 'Archived', color: 'error' },
    };

    const config = statusConfig[status] || { label: status, color: 'default' };
    return (
      <Chip
        label={config.label}
        size="small"
        color={config.color}
        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
      />
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h2" sx={{ fontWeight: 800 }}>
              My Properties
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your active listings, drafts, and review statuses
            </Typography>
          </Box>

          <Link href="/dashboard/properties/new" style={{ textDecoration: 'none' }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddCircleOutlineIcon />}
              sx={{ borderRadius: 2, fontWeight: 700 }}
            >
              Post Property
            </Button>
          </Link>
        </Box>

        {notice && (
          <Alert severity="info" onClose={() => setNotice(null)} sx={{ mb: 3 }}>
            {notice}
          </Alert>
        )}

        {loading ? (
          <Typography variant="body1">Loading properties...</Typography>
        ) : properties.length === 0 ? (
          <EmptyState
            title="You haven't listed any properties yet"
            description="Start by adding your apartment, villa, residential plot, or commercial space. Listing is free and connects you directly with genuine seekers."
            actionLabel="Post Your First Property"
            onAction={() => router.push('/dashboard/properties/new')}
          />
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Table aria-label="My properties table">
              <TableHead sx={{ bgcolor: 'background.default' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Property</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Price</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {properties.map((prop) => (
                  <TableRow key={prop.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {prop.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {prop.id.slice(0, 8)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{prop.category?.replace('_', ' ')}</Typography>
                      <Typography variant="caption" color="text.secondary">{prop.purpose}</Typography>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                      {formatINR(prop.price)}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{prop.address?.locality || '--'}</Typography>
                      <Typography variant="caption" color="text.secondary">{prop.address?.city}</Typography>
                    </TableCell>
                    <TableCell>{renderStatusChip(prop.status)}</TableCell>
                    <TableCell align="right">
                      {prop.status === 'DRAFT' && (
                        <Tooltip title="Submit for review">
                          <IconButton
                            color="primary"
                            onClick={() => handleSubmitReview(prop.id)}
                            size="small"
                          >
                            <PublishIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {prop.status === 'PUBLISHED' && (
                        <Tooltip title="Pause listing (hide from search)">
                          <IconButton
                            color="warning"
                            onClick={() => handleTogglePause(prop.id)}
                            size="small"
                          >
                            <PauseCircleOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {prop.status === 'PAUSED' && (
                        <Tooltip title="Resume listing">
                          <IconButton
                            color="success"
                            onClick={() => handleTogglePause(prop.id)}
                            size="small"
                          >
                            <PlayCircleOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      <Link href={`/properties/${prop.slug}`} target="_blank" style={{ textDecoration: 'none' }}>
                        <Tooltip title="View on site">
                          <IconButton size="small">
                            <OpenInNewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>

      <Footer />
    </Box>
  );
}
