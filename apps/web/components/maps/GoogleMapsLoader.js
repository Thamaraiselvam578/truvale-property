'use client';

import { useJsApiLoader } from '@react-google-maps/api';

const GOOGLE_MAPS_LIBRARIES = ['places'];

export function useGoogleMaps() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'truevale-google-map-script',
    googleMapsApiKey: apiKey,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  return {
    isLoaded: Boolean(apiKey && isLoaded),
    loadError,
    hasApiKey: Boolean(apiKey && apiKey.trim().length > 5),
    apiKey,
  };
}
