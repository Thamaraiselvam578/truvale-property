import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export default function ErrorShell({
  title = 'Something went wrong',
  message = 'We encountered an unexpected error while loading this content. Please try again.',
  code,
  onRetry,
}) {
  return (
    <Box
      sx={{
        py: 8,
        px: 3,
        textAlign: 'center',
        bgcolor: 'background.paper',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'error.light',
        my: 4,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          bgcolor: 'rgba(198, 40, 40, 0.08)',
          color: 'error.main',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2,
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 32 }} />
      </Box>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 440, mb: 2 }}>
        {message}
      </Typography>
      {code && (
        <Typography
          variant="caption"
          sx={{
            fontFamily: 'monospace',
            bgcolor: 'background.default',
            px: 1.5,
            py: 0.5,
            borderRadius: 1,
            color: 'text.secondary',
            mb: 3,
          }}
        >
          Reference Code: {code}
        </Typography>
      )}
      {onRetry && (
        <Button variant="contained" color="primary" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </Box>
  );
}
