'use client';

import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '@/theme';
import { AuthProvider } from './AuthProvider';

/**
 * Client-side provider wrapping MUI ThemeProvider, CssBaseline, and AuthProvider.
 */
export default function ThemeProvider({ children }) {
  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        {children}
      </AuthProvider>
    </MuiThemeProvider>
  );
}
