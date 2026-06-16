'use client';

import { useState, useCallback, useEffect } from 'react';
import { useIncidentStore } from '@/store/incidentStore';
import { Incident } from '@/lib/types';
import MapView from '@/components/map/MapView';
import IncidentList from '@/components/incident/IncidentList';
import IncidentDetail from '@/components/incident/IncidentDetail';
import IncidentForm from '@/components/incident/IncidentForm';
import AppShell from '@/components/layout/AppShell';

export default function HomePage() {
  const { incidents, initialized, selectedIncident, selectIncident } =
    useIncidentStore();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [formPosition, setFormPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const handleSelect = useCallback(
    (incident: Incident | null) => {
      selectIncident(incident);
    },
    [selectIncident]
  );

  const handleMapClick = useCallback(
    (lngLat: { lat: number; lng: number }) => {
      if (selectionMode) {
        // In selection mode: open form with clicked position
        setFormPosition(lngLat);
        setFormModalOpen(true);
        setSelectionMode(false);
      }
    },
    [selectionMode]
  );

  const handleNewIncident = useCallback(() => {
    if (selectionMode) {
      // Cancel selection mode
      setSelectionMode(false);
    } else {
      // Enter selection mode
      setSelectionMode(true);
      selectIncident(null);
    }
  }, [selectionMode, selectIncident]);

  const handleCloseForm = useCallback(() => {
    setFormModalOpen(false);
    setFormPosition(null);
  }, []);

  // Keyboard shortcut: Escape exits selection mode
  useEffect(() => {
    if (!selectionMode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectionMode(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectionMode]);

  if (!initialized) return null;

  return (
    <AppShell
      currentPath="/"
      onNewIncident={handleNewIncident}
      selectionMode={selectionMode}
    >
      <div style={{ position: 'relative', height: '100%' }}>
        {/* Map */}
        <MapView
          incidents={incidents}
          selectedIncident={selectedIncident}
          onSelectIncident={handleSelect}
          onMapClick={handleMapClick}
          centerOn={selectedIncident}
          selectionMode={selectionMode}
        />

        {/* Overlay panel with incident list */}
        <div className="map-overlay" onClick={(e) => e.stopPropagation()}>
          <div className="map-overlay-header">
            <h3>Incidencias ({incidents.length})</h3>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                className="btn btn-ghost btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                title="Toggle list"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </button>
            </div>
          </div>
          {sidebarOpen && (
            <IncidentList
              incidents={incidents}
              selectedId={selectedIncident?.id || null}
              onSelect={handleSelect}
            />
          )}
        </div>

        {/* Detail slide-in panel */}
        {selectedIncident && (
          <IncidentDetail
            incident={selectedIncident}
            onClose={() => selectIncident(null)}
          />
        )}

        {/* Create incident modal */}
        {formModalOpen && (
          <IncidentForm
            position={formPosition ?? undefined}
            onClose={handleCloseForm}
          />
        )}
      </div>
    </AppShell>
  );
}
