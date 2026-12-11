'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import InputAdornment from '@mui/material/InputAdornment';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import TerrainIcon from '@mui/icons-material/Terrain';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/components/providers/AuthProvider';
import { sendOtpToPhone, confirmOtpCode } from '@/lib/firebase';

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const { refreshUser } = useAuth();

  // Tab index: 0 = Land Owner (OTP), 1 = Buyer & Investor (OTP)
  const [tabIndex, setTabIndex] = useState(0);

  // OTP State
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const clean = phone.trim().replace(/[\s-]/g, '');
    if (!clean || clean.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      await sendOtpToPhone(clean, 'recaptcha-container');
      setOtpSent(true);
      setCountdown(60);
      setSuccessMsg(`Verification code sent to +91 ${clean.slice(-10)}`);
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please check the mobile number.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const role = tabIndex === 0 ? 'OWNER' : 'BUYER_TENANT';

    try {
      const res = await confirmOtpCode(otp, phone, role);
      await refreshUser();

      const profileDone = res.data?.profileCompleted;
      const loggedUser = res.data?.user;
      if (loggedUser?.role === 'ADMIN' || loggedUser?.role === 'MODERATOR') {
        router.push('/admin');
      } else if (!profileDone) {
        router.push('/auth/complete-profile');
      } else {
        router.push(redirectUrl);
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 5, md: 8 }, flexGrow: 1, display: 'flex', alignItems: 'center' }}>
        <Container maxWidth="sm">
          <Paper
            elevation={3}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
            }}
          >
            {/* Header Brand */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Typography variant="overline" sx={{ letterSpacing: 1.5, fontWeight: 700, color: 'primary.main' }}>
                TRUEVALE LAND EXCHANGE
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, mt: 0.5, mb: 1, color: 'text.primary' }}>
                Truevale Login
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Unified sign in &amp; instant registration with secure SMS OTP verification.
              </Typography>
            </Box>

            {/* Role Navigation Tabs */}
            <Tabs
              value={tabIndex}
              onChange={(_, val) => {
                setTabIndex(val);
                setError(null);
                setSuccessMsg(null);
                setOtpSent(false);
                setOtp('');
              }}
              variant="fullWidth"
              sx={{
                mb: 3,
                bgcolor: 'action.hover',
                borderRadius: 2,
                p: 0.5,
                '& .MuiTabs-indicator': { display: 'none' },
                '& .MuiTab-root': {
                  borderRadius: 1.5,
                  minHeight: 44,
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  textTransform: 'none',
                  '&.Mui-selected': {
                    bgcolor: 'background.paper',
                    color: 'primary.main',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  },
                },
              }}
            >
              <Tab icon={<TerrainIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Land Owner" />
              <Tab icon={<PersonOutlineIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Buyer & Investor" />
            </Tabs>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
              </Alert>
            )}

            {successMsg && (
              <Alert severity="success" sx={{ mb: 2.5 }}>
                {successMsg}
              </Alert>
            )}

            {/* Mobile Phone Number + Real OTP Authentication */}
            <Box>
              {!otpSent ? (
                <Box component="form" onSubmit={handleSendOtp}>
                  <TextField
                    fullWidth
                    label="10-Digit Mobile Number"
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                    required
                    disabled={loading}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <PhoneIphoneIcon color="action" sx={{ fontSize: 20 }} />
                            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                              +91
                            </Typography>
                          </Box>
                        </InputAdornment>
                      ),
                    }}
                    helperText="We will send an SMS OTP for instant authentication"
                    sx={{ mb: 3 }}
                  />

                  <div id="recaptcha-container" />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading || phone.length < 10}
                    sx={{
                      py: 1.5,
                      fontWeight: 700,
                      borderRadius: 2,
                      background:
                        tabIndex === 0
                          ? 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)'
                          : 'linear-gradient(135deg, #0d47a1 0%, #1976d2 100%)',
                    }}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Send Verification OTP'}
                  </Button>
                </Box>
              ) : (
                <Box component="form" onSubmit={handleVerifyOtp}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Code sent to <strong>+91 {phone}</strong>
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => {
                        setOtpSent(false);
                        setOtp('');
                      }}
                      sx={{ textTransform: 'none' }}
                    >
                      Change Number
                    </Button>
                  </Box>

                  <TextField
                    fullWidth
                    label="Enter 6-Digit OTP"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                    required
                    autoFocus
                    disabled={loading}
                    inputProps={{
                      maxLength: 6,
                      style: { letterSpacing: 8, textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 },
                    }}
                    sx={{ mb: 3 }}
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading || otp.length < 6}
                    sx={{
                      py: 1.5,
                      fontWeight: 700,
                      borderRadius: 2,
                      background:
                        tabIndex === 0
                          ? 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)'
                          : 'linear-gradient(135deg, #0d47a1 0%, #1976d2 100%)',
                    }}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify & Continue'}
                  </Button>

                  <Box sx={{ textAlign: 'center', mt: 2 }}>
                    {countdown > 0 ? (
                      <Typography variant="caption" color="text.secondary">
                        Resend code in {countdown}s
                      </Typography>
                    ) : (
                      <Button
                        size="small"
                        onClick={handleSendOtp}
                        disabled={loading}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Resend OTP Code
                      </Button>
                    )}
                  </Box>
                </Box>
              )}
            </Box>

            {/* Footer Trust Note */}
            <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" display="block">
                Secured by 256-bit encrypted SMS OTP authentication. By signing in, you agree to Truevale Terms of Service and Privacy Policy.
              </Typography>
            </Box>
          </Paper>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      }
    >
      <SignInContent />
    </Suspense>
  );
}

