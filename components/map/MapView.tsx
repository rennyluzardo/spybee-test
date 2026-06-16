'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import { Incident } from '@/lib/types';
import { MAPBOX_DEFAULTS, PRIORITY_COLORS } from '@/lib/constants';
import { useIncidentMarkers } from './IncidentMarker';

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface MapViewProps {
  incidents: Incident[];
  selectedIncident: Incident | null;
  onSelectIncident: (incident: Incident | null) => void;
  onMapClick?: (lngLat: { lat: number; lng: number }) => void;
  className?: string;
  interactive?: boolean;
  centerOn?: Incident | null;
  selectionMode?: boolean;
}

export default function MapView({
  incidents,
  selectedIncident,
  onSelectIncident,
  onMapClick,
  className = '',
  interactive = true,
  centerOn,
  selectionMode = false,
}: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const onMapClickRef = useRef(onMapClick);
  const onSelectIncidentRef = useRef(onSelectIncident);

  // Keep callback refs fresh
  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  useEffect(() => {
    onSelectIncidentRef.current = onSelectIncident;
  }, [onSelectIncident]);

  const handleSelect = useCallback(
    (incident: Incident) => {
      onSelectIncidentRef.current(incident);
    },
    []
  );

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || mapInstance.current) return;

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAPBOX_DEFAULTS.style,
      center: MAPBOX_DEFAULTS.center,
      zoom: MAPBOX_DEFAULTS.zoom,
      maxZoom: MAPBOX_DEFAULTS.maxZoom,
      minZoom: MAPBOX_DEFAULTS.minZoom,
      attributionControl: false,
      interactive,
    });

    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
    map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-left');

    map.on('load', () => {
      setMapLoaded(true);
    });

    map.on('click', (e) => {
      // Always deselect incident on map click
      onSelectIncidentRef.current(null);
      // Fire the coordinate callback
      if (onMapClickRef.current) {
        onMapClickRef.current({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      }
    });

    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
      setMapLoaded(false);
    };
  }, []);

  // Center on selected incident
  useEffect(() => {
    if (!mapInstance.current || !centerOn) return;

    mapInstance.current.flyTo({
      center: [centerOn.coordinates.lng, centerOn.coordinates.lat],
      zoom: 16,
      duration: 800,
    });
  }, [centerOn]);

  // Update interactivity
  useEffect(() => {
    if (!mapInstance.current) return;
    if (interactive) {
      mapInstance.current.dragPan.enable();
      mapInstance.current.scrollZoom.enable();
      mapInstance.current.boxZoom.enable();
    } else {
      mapInstance.current.dragPan.disable();
      mapInstance.current.scrollZoom.disable();
      mapInstance.current.boxZoom.disable();
    }
  }, [interactive]);

  // Update cursor for selection mode
  useEffect(() => {
    if (!mapContainer.current) return;
    const canvas = mapContainer.current.querySelector('.mapboxgl-canvas') as HTMLElement;
    if (!canvas) return;
    canvas.style.cursor = selectionMode ? 'crosshair' : '';
  }, [selectionMode, mapLoaded]);

  // Manage markers
  useIncidentMarkers(
    mapInstance.current,
    incidents,
    selectedIncident?.id || null,
    handleSelect
  );

  const legendItems = [
    { color: PRIORITY_COLORS.high.marker, label: 'Alta' },
    { color: PRIORITY_COLORS.medium.marker, label: 'Media' },
    { color: PRIORITY_COLORS.low.marker, label: 'Baja' },
  ];

  return (
    <div
      className={`map-container ${className}`}
      ref={mapContainer}
      style={selectionMode ? { cursor: 'crosshair' } : undefined}
    >
      {/* Selection mode indicator */}
      {selectionMode && mapLoaded && (
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 20,
            background: '#0F172A',
            color: 'white',
            padding: '8px 20px',
            borderRadius: 8,
            fontSize: '0.8125rem',
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            pointerEvents: 'none',
          }}
        >
          Haz clic en el mapa para seleccionar la ubicación
        </div>
      )}

      {mapLoaded && (
        <div className="map-legend" onClick={(e) => e.stopPropagation()}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 2 }}>
            Prioridad
          </div>
          {legendItems.map((item) => (
            <div className="legend-item" key={item.label}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: item.color,
                  display: 'inline-block',
                }}
              />
              {item.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
