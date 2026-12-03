import { useState, useCallback } from 'react';

export function useGeolocation() {
  const [location, setLocation] = useState(null); // { lat, lng, accuracy, label, isManual }
  const [status, setStatus] = useState('idle'); // idle | requesting | granted | denied | error
  const [error, setError] = useState('');

  const requestGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('error');
      setError('Geolocation is not supported by your browser. Please search manually.');
      return;
    }
    setStatus('requesting');
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
          label: 'Current GPS Location',
          isManual: false,
        });
        setStatus('granted');
      },
      (err) => {
        setStatus('denied');
        setError(
          err.code === 1
            ? 'GPS permission denied. Please enter a city or locality manually below.'
            : 'Unable to determine GPS position. Please use manual location search.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const searchManualLocation = useCallback(async (query) => {
    if (!query?.trim()) return null;
    setStatus('requesting');
    setError('');
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
      );
      const data = await resp.json();
      if (data?.length > 0) {
        const loc = {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          accuracy: null,
          label: data[0].display_name,
          isManual: true,
        };
        setLocation(loc);
        setStatus('granted');
        return loc;
      }
      setStatus('error');
      setError('Location not found on OpenStreetMap. Try a city or district name.');
      return null;
    } catch {
      setStatus('error');
      setError('Manual location lookup failed. Check network connectivity.');
      return null;
    }
  }, []);

  return { location, status, error, requestGPS, searchManualLocation, setLocation };
}
