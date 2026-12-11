'use client';

import React from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 8, md: 12 }, flexGrow: 1, display: 'flex', alignItems: 'center' }}>
        <Container maxWidth="sm">
          <Paper
            sx={{
              p: { xs: 4, sm: 6 },
              borderRadius: 4,
              textAlign: 'center',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '4rem', sm: '6rem' },
                fontWeight: 900,
                color: 'primary.main',
                lineHeight: 1,
                mb: 2,
              }}
            >
              404
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 1.5 }}>
              Property Not Found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.6 }}>
              The property listing you are looking for may have been sold, archived, or the link may be inaccurate.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/properties" style={{ textDecoration: 'none' }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<SearchOutlinedIcon />}
                  sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}
                >
                  Search Properties
                </Button>
              </Link>
              <Link href="/" style={{ textDecoration: 'none' }}>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<HomeOutlinedIcon />}
                  sx={{ borderRadius: 2, px: 3 }}
                >
                  Back to Home
                </Button>
              </Link>
            </Box>
          </Paper>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
