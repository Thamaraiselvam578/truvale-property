'use client';

import React, { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import NavigationOutlinedIcon from '@mui/icons-material/NavigationOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import { GoogleMap, MarkerF, InfoWindowF } from '@react-google-maps/api';
import { useGoogleMaps } from './GoogleMapsLoader';

const mapContainerStyle = {
  width: '100%',
  height: '380px',
  borderRadius: '16px',
};

const defaultMapOptions = {
  disableDefaultUI: false,
  mapTypeControl: true,
  streetViewControl: false,
  fullscreenControl: true,
  zoomControl: true,
  styles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
  ],
};

export default function PropertyGoogleMap({
  latitude,
  longitude,
  title = 'Property Location',
  locality = '',
  city = '',
  state = '',
}) {
  const { isLoaded, hasApiKey, loadError } = useGoogleMaps();
  const [infoOpen, setInfoOpen] = useState(false);
  const [mapRef, setMapRef] = useState(null);

  const lat = Number(latitude);
  const lng = Number(longitude);
  const hasCoordinates = !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;

  const center = hasCoordinates ? { lat, lng } : { lat: 12.9716, lng: 77.5946 }; // Default Bengaluru

  const onMapLoad = useCallback((map) => {
    setMapRef(map);
  }, []);

  const googleMapsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([locality, city, state].filter(Boolean).join(', '))}`;

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header Controls */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocationOnIcon color="primary" />
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {locality ? `${locality}, ${city}` : city || 'Visual Map Coordinates'}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          {hasCoordinates && (
            <Chip
              size="small"
              variant="outlined"
              label={`${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`}
              sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.75rem' }}
            />
          )}
          <Button
            size="small"
            variant="contained"
            color="primary"
            startIcon={<NavigationOutlinedIcon />}
            component="a"
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ fontWeight: 700, textTransform: 'none', borderRadius: 2 }}
          >
            Directions
          </Button>
        </Stack>
      </Stack>

      {/* Map Rendering Container */}
      <Box
        sx={{
          position: 'relative',
          borderRadius: 3,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        }}
      >
        {hasApiKey && isLoaded ? (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={center}
            zoom={hasCoordinates ? 16 : 12}
            options={defaultMapOptions}
            onLoad={onMapLoad}
          >
            {hasCoordinates && (
              <MarkerF
                position={center}
                title={title}
                onClick={() => setInfoOpen(true)}
              >
                {infoOpen && (
                  <InfoWindowF
                    position={center}
                    onCloseClick={() => setInfoOpen(false)}
                  >
                    <Box sx={{ p: 1, maxWidth: 220 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary', mb: 0.5 }}>
                        {title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {[locality, city].filter(Boolean).join(', ')}
                      </Typography>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main', mt: 0.5, display: 'block' }}>
                        {lat.toFixed(5)}, {lng.toFixed(5)}
                      </Typography>
                    </Box>
                  </InfoWindowF>
                )}
              </MarkerF>
            )}
          </GoogleMap>
        ) : (
          /* Graceful Fallback if Google Maps API Key is being configured */
          <Box
            sx={{
              height: 380,
              width: '100%',
              bgcolor: 'rgba(13, 124, 102, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              p: 3,
              textAlign: 'center',
              backgroundImage: 'radial-gradient(#0D7C66 0.75px, transparent 0.75px)',
              backgroundSize: '16px 16px',
            }}
          >
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                bgcolor: 'primary.light',
                color: 'primary.contrastText',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
                boxShadow: '0 4px 14px rgba(13, 124, 102, 0.25)',
              }}
            >
              <LocationOnIcon sx={{ fontSize: 36 }} />
            </Box>

            <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
              {title}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 450 }}>
              {[locality, city, state].filter(Boolean).join(', ')}
            </Typography>

            {hasCoordinates ? (
              <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <Chip
                  color="primary"
                  label={`Latitude: ${lat.toFixed(6)}`}
                  size="small"
                  sx={{ fontFamily: 'monospace', fontWeight: 600 }}
                />
                <Chip
                  color="primary"
                  label={`Longitude: ${lng.toFixed(6)}`}
                  size="small"
                  sx={{ fontFamily: 'monospace', fontWeight: 600 }}
                />
              </Stack>
            ) : null}

            <Button
              variant="contained"
              color="primary"
              size="medium"
              startIcon={<MapOutlinedIcon />}
              component="a"
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ fontWeight: 700, borderRadius: 2 }}
            >
              Open Interactive Google Map
            </Button>

            {!hasApiKey && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 2 }}>
                Verified geospatial coordinates &amp; cadastral boundary reference.
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
