import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

const createPinIcon = (color, label) =>
  L.divIcon({
    className: 'custom-medora-pin',
    html: `<div style="background:${color};color:white;width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.3);"><span style="transform:rotate(45deg);font-size:12px;font-weight:700;">${label}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  });

const ICONS = {
  user: createPinIcon('#06B6D4', '●'),
  hospital: createPinIcon('#07142B', 'H'),
  emergency: createPinIcon('#DC2626', '+'),
  pharmacy: createPinIcon('#0D9488', 'Rx'),
  lab: createPinIcon('#7C3AED', 'L'),
  blood: createPinIcon('#E11D48', 'B'),
  ambulance: createPinIcon('#EA580C', '🚑'),
};

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 13, { animate: true });
  }, [center, map]);
  return null;
}

export default function HealthcareMap({ userLocation, facilities = [], ambulanceLocation = null, height = '420px' }) {
  const center = userLocation
    ? [userLocation.lat, userLocation.lng]
    : facilities[0]?.gps
    ? [facilities[0].gps.lat, facilities[0].gps.lng]
    : [13.0627, 80.2528]; // Map viewport only when user hasn't shared GPS yet

  const getIcon = (fac) => {
    const cat = (fac.category || '').toLowerCase();
    if (cat.includes('emergency')) return ICONS.emergency;
    if (cat.includes('pharmacy')) return ICONS.pharmacy;
    if (cat.includes('lab') || cat.includes('diagnostic')) return ICONS.lab;
    if (cat.includes('blood')) return ICONS.blood;
    return ICONS.hospital;
  };

  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-card relative">
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />

        {userLocation && (
          <>
            <Marker position={[userLocation.lat, userLocation.lng]} icon={ICONS.user}>
              <Popup>
                <div className="text-xs">
                  <p className="font-bold text-navy-900">{userLocation.label || 'Your Location'}</p>
                  <p className="text-slate-600">
                    {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                  </p>
                </div>
              </Popup>
            </Marker>
            <Circle center={[userLocation.lat, userLocation.lng]} radius={1200} pathOptions={{ color: '#06B6D4', fillOpacity: 0.08 }} />
          </>
        )}

        {facilities.map((fac) =>
          fac.gps?.lat && fac.gps?.lng ? (
            <Marker key={fac._id} position={[fac.gps.lat, fac.gps.lng]} icon={getIcon(fac)}>
              <Popup>
                <div className="text-xs space-y-1 max-w-[220px]">
                  <p className="font-bold text-navy-900">{fac.name}</p>
                  <p className="text-medcyan-600 font-semibold">{fac.category}</p>
                  <p className="text-slate-600">{fac.address}</p>
                  {fac.distanceKm !== null && fac.distanceKm !== undefined && (
                    <p className="font-semibold text-navy-900">{fac.distanceKm} km away</p>
                  )}
                  <a
                    href={`https://www.openstreetmap.org/directions?from=${userLocation?.lat || ''},${userLocation?.lng || ''}&to=${fac.gps.lat},${fac.gps.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block mt-1 text-medcyan-600 underline font-semibold"
                  >
                    Open Directions →
                  </a>
                </div>
              </Popup>
            </Marker>
          ) : null
        )}

        {ambulanceLocation && (
          <Marker position={[ambulanceLocation.lat, ambulanceLocation.lng]} icon={ICONS.ambulance}>
            <Popup>
              <div className="text-xs font-semibold text-orange-700">Ambulance Unit (Demo/Live Telemetry)</div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
