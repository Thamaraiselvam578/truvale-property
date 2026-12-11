import React from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'Report Abuse or Fraud — Bharat Property',
  description: 'Report fraudulent listings, unauthorized broker posts, or incorrect property details.',
};

export default function ReportAbusePage() {
  const categories = [
    {
      title: 'Fake or Misleading Price',
      desc: 'Listing price is significantly lower than actual demand to bait inquiries or hidden charges are undisclosed.',
    },
    {
      title: 'Unauthorized Broker / Fake Owner Listing',
      desc: 'The poster is not the legal owner or does not hold written authorization from the owner to market the property.',
    },
    {
      title: 'Property Already Sold / Rented',
      desc: 'Listing remains active despite being unavailable, used to redirect callers to alternate properties.',
    },
    {
      title: 'Invalid or Fraudulent RERA Details',
      desc: 'RERA number does not correspond to the project or belongs to a different developer/promoter.',
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 5, md: 8 }, flexGrow: 1 }}>
        <Container maxWidth="md">
          <Typography variant="overline" color="error.main" sx={{ fontWeight: 700, letterSpacing: '0.1em' }}>
            Integrity & Trust
          </Typography>
          <Typography variant="h1" sx={{ mb: 2 }}>
            Report Fraud or Inaccurate Listings
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.125rem', lineHeight: 1.8, mb: 5 }}>
            Our moderation team investigates flagged listings within 24 hours. When viewing any specific property page, you can click the &quot;Report Listing&quot; button directly to submit the listing ID with your report.
          </Typography>

          <Typography variant="h4" sx={{ mb: 3 }}>
            Violation Categories
          </Typography>
          <Stack spacing={2.5} sx={{ mb: 6 }}>
            {categories.map((cat, idx) => (
              <Paper key={idx} sx={{ p: 3, borderRadius: 2.5, display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <FlagOutlinedIcon color="error" sx={{ mt: 0.5, flexShrink: 0 }} />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {cat.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {cat.desc}
                  </Typography>
                </Box>
              </Paper>
            ))}
          </Stack>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
