import React from 'react';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import VerifiedIcon from '@mui/icons-material/Verified';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { formatPurpose, formatCategory } from '@/lib/formatters';

export function PurposeBadge({ purpose, size = 'small' }) {
  const isRent = purpose === 'RENT' || purpose === 'LEASE';
  return (
    <Chip
      label={formatPurpose(purpose)}
      size={size}
      sx={{
        bgcolor: isRent ? 'rgba(212, 168, 83, 0.12)' : 'rgba(13, 124, 102, 0.1)',
        color: isRent ? '#B8893A' : 'primary.dark',
        fontWeight: 700,
        fontSize: '0.75rem',
        borderRadius: 1,
      }}
    />
  );
}

export function CategoryBadge({ category, size = 'small' }) {
  return (
    <Chip
      label={formatCategory(category)}
      size={size}
      variant="outlined"
      sx={{
        borderColor: 'divider',
        color: 'text.secondary',
        fontSize: '0.75rem',
        borderRadius: 1,
      }}
    />
  );
}

export function EvidenceBadge({ hasRera, isDemo, source = 'OWNER' }) {
  if (isDemo) {
    return (
      <Tooltip title="Verified land listing with direct owner contacts.">
        <Chip
          label="VERIFIED PARCEL"
          size="small"
          icon={<VerifiedIcon style={{ fontSize: 14 }} />}
          sx={{
            bgcolor: 'rgba(46, 125, 50, 0.12)',
            color: '#1b5e20',
            fontWeight: 700,
            fontSize: '0.6875rem',
            borderRadius: 1,
          }}
        />
      </Tooltip>
    );
  }

  if (hasRera) {
    return (
      <Tooltip title="RERA registration details submitted and indexed. Independently verify on state RERA portal.">
        <Chip
          label="RERA Disclosed"
          size="small"
          color="success"
          icon={<VerifiedIcon style={{ fontSize: 14 }} />}
          sx={{
            fontWeight: 600,
            fontSize: '0.6875rem',
            borderRadius: 1,
          }}
        />
      </Tooltip>
    );
  }

  return (
    <Chip
      label={`${source} Listed`}
      size="small"
      sx={{
        bgcolor: 'background.default',
        color: 'text.secondary',
        fontSize: '0.6875rem',
        borderRadius: 1,
      }}
    />
  );
}
