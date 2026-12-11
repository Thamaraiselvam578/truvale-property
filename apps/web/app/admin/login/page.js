'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import InputAdornment from '@mui/material/InputAdornment';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/components/providers/AuthProvider';
import { ShieldOutlined } from '@mui/icons-material';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, refreshUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login({ email: email.trim(), password });
      await refreshUser();

      if (user.role === 'ADMIN' || user.role === 'MODERATOR') {
        router.push('/admin');
      } else {
        setError('Unauthorized access. This console is restricted to administrators and moderators.');
      }
    } catch (err) {
      setError(err.message || 'Invalid administrator email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Header />
      <Box component="main" sx={{ py: { xs: 6, md: 10 }, flexGrow: 1, display: 'flex', alignItems: 'center' }}>
        <Container maxWidth="xs">
          <Paper
            elevation={4}
            sx={{
              p: { xs: 3, sm: 4.5 },
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.12)',
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 3.5 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2,
                  bgcolor: '#1b5e20',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                  boxShadow: '0 4px 16px rgba(27, 94, 32, 0.3)',
                }}
              >
                <ShieldOutlined sx={{ fontSize: 32 }} />
              </Box>
              <Typography variant="overline" sx={{ letterSpacing: 2, fontWeight: 800, color: 'primary.main' }}>
                STAFF ACCESS ONLY
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, mb: 1, color: 'text.primary' }}>
                Admin Portal
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Restricted moderation console for Truevale platform operations.
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                type="email"
                label="Admin Email Address"
                placeholder="admin.demo@bharatproperty.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                autoFocus
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2.5 }}
              />

              <TextField
                fullWidth
                type="password"
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || !email || !password}
                sx={{
                  py: 1.5,
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #144918 0%, #225e25 100%)',
                  },
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In to Admin Console'}
              </Button>
            </Box>
          </Paper>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}
