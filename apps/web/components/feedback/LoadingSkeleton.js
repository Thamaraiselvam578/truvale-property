import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Grid from '@mui/material/Grid';

export function PropertyCardSkeleton() {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
      <Skeleton variant="rectangular" height={220} animation="wave" />
      <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
        <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
          <Skeleton variant="rounded" width={70} height={24} />
          <Skeleton variant="rounded" width={90} height={24} />
        </Box>
        <Skeleton variant="text" width="60%" height={36} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="90%" height={24} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="50%" height={20} sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', gap: 2, pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Skeleton variant="text" width="30%" height={20} />
          <Skeleton variant="text" width="30%" height={20} />
        </Box>
      </CardContent>
    </Card>
  );
}

export function PropertyGridSkeleton({ count = 6 }) {
  return (
    <Grid container spacing={3}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid item xs={12} sm={6} md={4} key={index}>
          <PropertyCardSkeleton />
        </Grid>
      ))}
    </Grid>
  );
}

export function PageHeaderSkeleton() {
  return (
    <Box sx={{ mb: 4 }}>
      <Skeleton variant="text" width={180} height={24} sx={{ mb: 1 }} />
      <Skeleton variant="text" width={320} height={44} sx={{ mb: 1 }} />
      <Skeleton variant="text" width={480} height={24} />
    </Box>
  );
}
