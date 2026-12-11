import React from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'Safety & Due Diligence Guide — Bharat Property',
  description:
    'Comprehensive safety guide for Indian property buyers and tenants: title deeds, encumbrance certificates, RERA verification, and fraud prevention.',
};

export default function SafetyPage() {
  const steps = [
    {
      title: 'Verify RERA Registration for New Projects',
      desc: 'All commercial and residential real estate projects where land exceeds 500 sq.meters or has more than 8 apartments must be registered with the respective State RERA Authority. Always verify the registration number directly on your state RERA portal (e.g., rera.karnataka.gov.in, maharera.mahaonline.gov.in).',
    },
    {
      title: 'Obtain an Encumbrance Certificate (EC)',
      desc: 'Before purchasing resale property or land, apply for an Encumbrance Certificate for at least 15 to 30 years from the Sub-Registrar Office to verify there are no registered mortgages, legal disputes, or unpaid bank dues.',
    },
    {
      title: 'Inspect Revenue Records (Patta / Khata / Chitta / RTC)',
      desc: 'Ensure revenue records reflect the current seller as the undisputed holder. For apartments, verify the approved building plan, commencement certificate (CC), and occupancy certificate (OC).',
    },
    {
      title: 'Never Transfer Advance Booking Amounts to Unverified Parties',
      desc: 'Never make cash or UPI advance transfers before physically visiting the property and verifying identity documents against title papers. Be vigilant of below-market price claims requiring immediate deposits.',
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 5, md: 8 }, flexGrow: 1 }}>
        <Container maxWidth="md">
          <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700, letterSpacing: '0.1em' }}>
            Consumer Protection
          </Typography>
          <Typography variant="h1" sx={{ mb: 2 }}>
            Indian Property Safety & Due Diligence Guide
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.125rem', lineHeight: 1.8, mb: 5 }}>
            Real estate purchases are among the largest financial investments you will make. Follow this official due diligence checklist before signing agreements or paying advance amounts.
          </Typography>

          <Stack spacing={3} sx={{ mb: 6 }}>
            {steps.map((step, idx) => (
              <Paper key={idx} sx={{ p: 3.5, borderRadius: 3, display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                <CheckCircleOutlineIcon color="primary" sx={{ fontSize: 28, mt: 0.5, flexShrink: 0 }} />
                <Box>
                  <Typography variant="h5" sx={{ mb: 1, fontWeight: 700 }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {step.desc}
                  </Typography>
                </Box>
              </Paper>
            ))}
          </Stack>

          <Paper
            sx={{
              p: 3.5,
              borderRadius: 3,
              bgcolor: 'rgba(212, 168, 83, 0.08)',
              border: '1px solid rgba(212, 168, 83, 0.3)',
            }}
          >
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
              <WarningAmberIcon sx={{ color: '#B8893A', fontSize: 28, mt: 0.5, flexShrink: 0 }} />
              <Box>
                <Typography variant="h5" sx={{ color: '#8C6318', fontWeight: 700, mb: 1 }}>
                  Need Legal Assistance?
                </Typography>
                <Typography variant="body2" sx={{ color: '#5C400D', lineHeight: 1.7 }}>
                  Bharat Property strongly advises every home buyer to engage a qualified, practicing advocate specialized in property and land law in your local jurisdiction to scrutinize original documents before registering deed of conveyance.
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
