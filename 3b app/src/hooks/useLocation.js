import { useState, useRef } from 'react';
import { stores, distanceTo, distanceLabel } from '../data/stores.js';

const FALLBACK = { lat: 19.4326, lng: -99.1332 };

export function useLocation() {
  const [userPos,       setUserPos]       = useState(null);
  const [nearbyStores,  setNearbyStores]  = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState(null);

  
  const requestedRef = useRef(false);

  function applyPosition(lat, lng) {
    setUserPos({ lat, lng });
    const sorted = stores
      .map(s => ({ ...s, distanceKm: distanceTo(lat, lng, s.lat, s.lng) }))
      .map(s => ({ ...s, distanceLabel: distanceLabel(s.distanceKm) }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
    setNearbyStores(sorted);
    setSelectedStore(prev => prev ?? sorted[0] ?? null);
    setLoading(false);
  }

  function requestLocation() {
    
    if (requestedRef.current) return;
    requestedRef.current = true;

    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocalización no disponible');
      applyPosition(FALLBACK.lat, FALLBACK.lng);
      return;
    }

    function doGet() {
      navigator.geolocation.getCurrentPosition(
        pos  => applyPosition(pos.coords.latitude, pos.coords.longitude),
        err  => { setError(err.message); applyPosition(FALLBACK.lat, FALLBACK.lng); },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      );
    }

    
    const GeoPlugin = window.Capacitor?.Plugins?.Geolocation;
    if (GeoPlugin) {
      GeoPlugin.requestPermissions().catch(() => {}).finally(doGet);
    } else {
      doGet();
    }
  }

  return { userPos, nearbyStores, selectedStore, setSelectedStore, loading, error, requestLocation };
}