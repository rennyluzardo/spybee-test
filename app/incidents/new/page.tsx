'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import IncidentForm from '@/components/incident/IncidentForm';
import MapView from '@/components/map/MapView';
import { useIncidentStore } from '@/store/incidentStore';

export default function NewIncidentPage() {
  const { incidents, selectedIncident, selectIncident } = useIncidentStore();
  const [mounted, setMounted] = useState(false);
  const [clickPosition, setClickPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleMapClick = (lngLat: { lat: number; lng: number }) => {
    setClickPosition(lngLat);
  };

  if (!mounted) return null;

  return (
    <AppShell currentPath="/incidents/new">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 24, height: '100%', padding: 24 }}>
        {/* Map view for selecting location */}
        <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #E2E8F0' }}>
          <MapView
            incidents={incidents}
            selectedIncident={selectedIncident}
            onSelectIncident={selectIncident}
            onMapClick={handleMapClick}
            interactive={true}
          />
        </div>

        {/* Form */}
        <div style={{ overflowY: 'auto' }}>
          <IncidentForm
            position={clickPosition || undefined}
            embedded={true}
          />
        </div>
      </div>
    </AppShell>
  );
}
