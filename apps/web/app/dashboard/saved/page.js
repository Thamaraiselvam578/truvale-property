'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PropertyCard from '@/components/property/PropertyCard';
import EmptyState from '@/components/feedback/EmptyState';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';

export default function SavedPropertiesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [infoMessage, setInfoMessage] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
      return;
    }

    async function fetchSaved() {
      try {
        setLoading(true);
        const res = await apiClient('/me/saved-properties');
        setSavedItems(res.data?.properties || []);
      } catch (err) {
        setError(err.message || 'Could not load your saved properties.');
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchSaved();
    }
  }, [user, authLoading, router]);

  const handleSaveToggle = async (propertyId, nextSaved) => {
    if (!nextSaved) {
      try {
        await apiClient(`/properties/${propertyId}/save`, { method: 'DELETE' });
        setSavedItems((prev) => prev.filter((item) => item.property.id !== propertyId));
        setInfoMessage('Property removed from your bookmarks.');
        setTimeout(() => setInfoMessage(null), 3000);
      } catch (err) {
        setError(err.message || 'Failed to update saved property.');
      }
    }
  };

  if (authLoading || loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Header />
        <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1, textAlign: 'center' }}>
          <CircularProgress color="primary" />
          <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
            Loading your saved properties...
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
        <Box sx={{ mb: 4 }}>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <Button startIcon={<ArrowBackIcon />} sx={{ color: 'text.secondary', fontWeight: 600, pl: 0 }}>
              Back to Dashboard
            </Button>
          </Link>
          <Typography variant="h2" sx={{ fontWeight: 800, mt: 1 }}>
            Saved Properties ({savedItems.length})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Keep track of homes, plots, and commercial units you have shortlisted for inspection.
          </Typography>
        </Box>

        {infoMessage && (
          <Alert severity="info" sx={{ mb: 3 }} onClose={() => setInfoMessage(null)}>
            {infoMessage}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {savedItems.length === 0 ? (
          <EmptyState
            title="No saved properties yet"
            message="When you browse listings, tap the heart icon on any property card to save it here for quick comparison."
            actionLabel="Discover Properties"
            actionHref="/properties"
          />
        ) : (
          <Grid container spacing={3}>
            {savedItems.map((item) => (
              <Grid item xs={12} sm={6} md={4} key={item.savedId}>
                <PropertyCard
                  property={{ ...item.property, isSaved: true }}
                  onSaveToggle={handleSaveToggle}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <Footer />
    </Box>
  );
}
