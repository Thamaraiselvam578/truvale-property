import React from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'Privacy Policy — Bharat Property',
  description: 'How Bharat Property collects, protects, and handles personal data and contact inquiries.',
};

export default function PrivacyPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 5, md: 8 }, flexGrow: 1 }}>
        <Container maxWidth="md">
          <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700, letterSpacing: '0.1em' }}>
            Privacy
          </Typography>
          <Typography variant="h1" sx={{ mb: 2 }}>
            Privacy Policy
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 4 }}>
            Last revised: October 2026
          </Typography>

          <Paper sx={{ p: 4, borderRadius: 3, mb: 4 }}>
            <Typography variant="h4" sx={{ mb: 2 }}>
              1. Information We Collect
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
              We collect information necessary to facilitate real estate discovery: contact details (email and mobile number for verification), user profile information (such as city, company name, or RERA registration), and property listing attributes. We do not store sensitive identification numbers like Aadhaar or PAN during public sign-up.
            </Typography>

            <Typography variant="h4" sx={{ mb: 2 }}>
              2. How Your Contact Details Are Used
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
              When you submit an enquiry regarding a listed property, your contact details are shared exclusively with the verified listing owner or authorized agent to respond to your specific query. We do not sell user telephone numbers to third-party telemarketers or bulk lead lists.
            </Typography>

            <Typography variant="h4" sx={{ mb: 2 }}>
              3. Cookies and Session Security
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
              We use secure, HTTP-only, SameSite cookies to manage authenticated sessions. Sensitive authentication tokens are not stored in unencrypted browser local storage.
            </Typography>

            <Typography variant="h4" sx={{ mb: 2 }}>
              4. Data Retention and Account Deletion
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              Users may request export or deletion of their account and associated listing records at any time through their dashboard settings or by contacting our data protection team.
            </Typography>
          </Paper>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
