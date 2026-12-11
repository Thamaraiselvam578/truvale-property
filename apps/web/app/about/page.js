import React from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'About Bharat Property — Our Mission & Editorial Principles',
  description:
    'Learn about Bharat Property: transparent, India-first real estate discovery with verified disclosures and no misleading claims.',
};

export default function AboutPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 5, md: 8 }, flexGrow: 1 }}>
        <Container maxWidth="md">
          <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700, letterSpacing: '0.1em' }}>
            About Us
          </Typography>
          <Typography variant="h1" sx={{ mb: 3 }}>
            Transparent Real Estate Discovery for India
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.125rem', lineHeight: 1.8, mb: 5 }}>
            Bharat Property was conceived with a straightforward mandate: eliminate misleading badges, opaque pricing, and uncontrolled broker spam from Indian real estate discovery.
          </Typography>

          <Paper sx={{ p: 4, mb: 5, borderRadius: 3 }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
              Our 3 Guiding Principles
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Typography variant="h6" sx={{ color: 'primary.main', mb: 1 }}>
                  1. Provenance Over Badges
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  We never label a property &quot;Verified&quot; based solely on a user checkbox. Every trust marker indicates exactly who submitted the information and whether official portal records were matched.
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="h6" sx={{ color: 'primary.main', mb: 1 }}>
                  2. India-First Architecture
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  From regional land area units (Gunthas, Cents, Grounds) to state-specific RERA formats and district administrative structures, our data models are engineered specifically for Indian realities.
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="h6" sx={{ color: 'primary.main', mb: 1 }}>
                  3. Privacy & Anti-Spam
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  Buyer and tenant contact numbers are never broadcast openly or sold to lead aggregators. Inquiries connect genuine seekers with owners and authorized agents directly.
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          <Typography variant="h4" sx={{ mb: 2 }}>
            Legal & Land Administration Notice
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
            Real estate and land-record administration in India is constitutionally governed at the state level. Systems such as Dharani (Telangana), Bhoomi (Karnataka), TNreginet (Tamil Nadu), MahaBhulekh (Maharashtra), and state RERA authorities maintain authoritative records. Bharat Property provides an indexing platform; buyers and tenants must independently verify title deeds, encumbrance certificates (EC), and municipal approvals before entering into any transaction.
          </Typography>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
