import React from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'Terms of Service — Bharat Property',
  description: 'Terms and conditions governing the use of Bharat Property platform.',
};

export default function TermsPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 5, md: 8 }, flexGrow: 1 }}>
        <Container maxWidth="md">
          <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700, letterSpacing: '0.1em' }}>
            Legal
          </Typography>
          <Typography variant="h1" sx={{ mb: 2 }}>
            Terms of Service
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 4 }}>
            Last revised: October 2026
          </Typography>

          <Paper sx={{ p: 4, borderRadius: 3, mb: 4 }}>
            <Typography variant="h4" sx={{ mb: 2 }}>
              1. Acceptance of Terms
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
              By accessing or using Bharat Property, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use the service.
            </Typography>

            <Typography variant="h4" sx={{ mb: 2 }}>
              2. Listing Accuracy and User Representations
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
              Property owners, builders, and registered brokers represent that all listings, pricing, measurements, RERA numbers, and photographs submitted are accurate and that they have legal authority to market the property. Fabricated listings, unauthorized broker re-posting, or misleading price claims are strictly prohibited and subject to immediate suspension.
            </Typography>

            <Typography variant="h4" sx={{ mb: 2 }}>
              3. Information Only; No Brokerage Guarantee
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
              Bharat Property acts as an information exchange and discovery platform. We do not act as an escrow agent, broker, or legal guarantor of title. Any contract, lease, or transaction entered into between users is strictly between the respective parties.
            </Typography>

            <Typography variant="h4" sx={{ mb: 2 }}>
              4. Prohibited Uses & Scraping
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              Automated data extraction, web scraping, harvesting contact details for bulk unsolicited marketing, or circumventing platform security measures is strictly forbidden.
            </Typography>
          </Paper>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
