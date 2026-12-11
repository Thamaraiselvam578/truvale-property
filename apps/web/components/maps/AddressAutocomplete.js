'use client';

import React, { useState } from 'react';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import SearchIcon from '@mui/icons-material/Search';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import ClearIcon from '@mui/icons-material/Clear';
import { Autocomplete } from '@react-google-maps/api';
import { useGoogleMaps } from './GoogleMapsLoader';

/**
 * Extracts comprehensive Indian geographical components from a Google Place or Geocoder result
 */
export function extractAddressComponents(place) {
  if (!place) return null;

  let streetNumber = '';
  let route = '';
  let sublocality = '';
  let sublocality2 = '';
  let locality = '';
  let taluk = '';
  let district = '';
  let state = '';
  let pincode = '';
  let country = '';
  let lat = null;
  let lng = null;

  if (place.geometry && place.geometry.location) {
    lat = typeof place.geometry.location.lat === 'function'
      ? place.geometry.location.lat()
      : place.geometry.location.lat;
    lng = typeof place.geometry.location.lng === 'function'
      ? place.geometry.location.lng()
      : place.geometry.location.lng;
  }

  if (Array.isArray(place.address_components)) {
    place.address_components.forEach((comp) => {
      const types = comp.types || [];
      if (types.includes('street_number')) streetNumber = comp.long_name;
      if (types.includes('route')) route = comp.long_name;
      if (types.includes('sublocality_level_1') || types.includes('sublocality')) {
        sublocality = comp.long_name;
      }
      if (types.includes('sublocality_level_2')) {
        sublocality2 = comp.long_name;
      }
      if (types.includes('locality')) {
        locality = comp.long_name;
      }
      if (types.includes('administrative_area_level_3')) {
        taluk = comp.long_name;
      }
      if (types.includes('administrative_area_level_2')) {
        district = comp.long_name;
      }
      if (types.includes('administrative_area_level_1')) {
        state = comp.long_name;
      }
      if (types.includes('postal_code')) {
        pincode = comp.long_name;
      }
      if (types.includes('country')) {
        country = comp.long_name;
      }
    });
  }

  const primaryCity = locality || district;
  const primaryLocality = sublocality || locality || district;
  const addressLine = [streetNumber, route, place.name && place.name !== primaryLocality ? place.name : '']
    .filter(Boolean)
    .join(', ') || place.formatted_address || '';

  return {
    formattedAddress: place.formatted_address || addressLine,
    addressLine: addressLine || place.formatted_address || '',
    locality: primaryLocality,
    village: sublocality2 || sublocality || '',
    taluk: taluk || '',
    district: district || primaryCity,
    city: primaryCity,
    state,
    pincode,
    country,
    latitude: lat,
    longitude: lng,
    rawPlace: place,
  };
}

export default function AddressAutocomplete({
  label = 'Search Address / Locality with Google Places',
  placeholder = 'Start typing address, street, or layout name...',
  value = '',
  onChange,
  onAddressSelect,
  required = false,
  helperText = 'Search across India via Google Maps Places',
  error = false,
  size = 'medium',
  sx = {},
  startIcon,
  showGpsButton = true,
  autoFocus = false,
  types = [],
  onKeyDown,
}) {
  const { isLoaded, hasApiKey } = useGoogleMaps();
  const [autocompleteRef, setAutocompleteRef] = useState(null);
  const [locating, setLocating] = useState(false);

  const onLoad = (autocomplete) => {
    // Restrict autocomplete search to India (country: 'in')
    autocomplete.setComponentRestrictions({ country: 'in' });
    if (types && types.length > 0) {
      autocomplete.setTypes(types);
    }
    autocomplete.setFields([
      'address_components',
      'geometry',
      'formatted_address',
      'name',
      'place_id',
    ]);
    setAutocompleteRef(autocomplete);
  };

  const onPlaceChanged = () => {
    if (!autocompleteRef) return;
    const place = autocompleteRef.getPlace();
    if (!place || !place.address_components) return;

    const geoData = extractAddressComponents(place);
    if (!geoData) return;

    if (onChange) {
      onChange(geoData.formattedAddress || geoData.addressLine);
    }

    if (onAddressSelect) {
      onAddressSelect(geoData);
    }
  };

  const handleGetCurrentLocation = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        // Attempt reverse geocoding via Google Maps Geocoder if loaded
        if (window.google && window.google.maps && window.google.maps.Geocoder) {
          try {
            const geocoder = new window.google.maps.Geocoder();
            geocoder.geocode({ location: { lat, lng } }, (results, status) => {
              if (status === 'OK' && results && results[0]) {
                const geoData = extractAddressComponents(results[0]);
                if (geoData) {
                  if (onAddressSelect) onAddressSelect(geoData);
                  if (onChange) onChange(geoData.formattedAddress);
                  setLocating(false);
                  return;
                }
              }
              // Fallback if geocoder had no components
              fallbackGps(lat, lng);
            });
            return;
          } catch (e) {
            console.warn('[AddressAutocomplete] Reverse geocoding error:', e);
          }
        }

        fallbackGps(lat, lng);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setLocating(false);
        alert('Could not retrieve current position. Please enter address manually.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const fallbackGps = (lat, lng) => {
    if (onAddressSelect) {
      onAddressSelect({
        latitude: lat,
        longitude: lng,
        formattedAddress: `GPS: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      });
    }
    if (onChange) {
      onChange(`GPS: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    }
    setLocating(false);
  };

  const inputElement = (
    <TextField
      fullWidth
      size={size}
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange && onChange(e.target.value)}
      onKeyDown={onKeyDown}
      required={required}
      error={error}
      helperText={helperText}
      autoFocus={autoFocus}
      sx={sx}
      InputProps={{
        startAdornment: startIcon !== false && (
          <InputAdornment position="start">
            {startIcon || <SearchIcon color="primary" />}
          </InputAdornment>
        ),
        endAdornment: (
          <InputAdornment position="end">
            {value && (
              <IconButton size="small" onClick={() => onChange && onChange('')} sx={{ mr: 0.5 }}>
                <ClearIcon fontSize="small" />
              </IconButton>
            )}
            {showGpsButton && (
              <Tooltip title="Use current GPS device location">
                <IconButton
                  size="small"
                  color="primary"
                  onClick={handleGetCurrentLocation}
                  disabled={locating}
                >
                  {locating ? <CircularProgress size={18} /> : <MyLocationIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
            )}
          </InputAdornment>
        ),
      }}
    />
  );

  if (hasApiKey && isLoaded) {
    return (
      <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
        {inputElement}
      </Autocomplete>
    );
  }

  return inputElement;
}
