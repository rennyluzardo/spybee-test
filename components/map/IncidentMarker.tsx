'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { Incident } from '@/lib/types';
import { PRIORITY_COLORS } from '@/lib/constants';

export function useIncidentMarkers(
  map: mapboxgl.Map | null,
  incidents: Incident[],
  selectedId: string | null,
  onSelect: (incident: Incident) => void
) {
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const popupsRef = useRef<Map<string, mapboxgl.Popup>>(new Map());
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // ── Create/remove markers when incident list changes ──
  useEffect(() => {
    if (!map) return;

    const currentIds = new Set(incidents.map((i) => i.id));
    const knownIds = new Set(markersRef.current.keys());

    // Remove stale markers
    for (const id of knownIds) {
      if (!currentIds.has(id)) {
        markersRef.current.get(id)!.remove();
        markersRef.current.delete(id);
        popupsRef.current.get(id)?.remove();
        popupsRef.current.delete(id);
      }
    }

    // Create new markers
    incidents.forEach((incident) => {
      if (markersRef.current.has(incident.id)) return;

      const color = PRIORITY_COLORS[incident.priority]?.marker || PRIORITY_COLORS.medium.marker;

      // Container: fixed 28x28px — the only thing Mapbox ever measures
      const el = document.createElement('div');
      el.style.cssText = `
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: ${color};
        border: 3px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        cursor: pointer;
        transition: box-shadow 150ms ease, outline 150ms ease;
        outline: 2px solid transparent;
        outline-offset: 2px;
      `;

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectRef.current(incident);
      });

      const marker = new mapboxgl.Marker({
        element: el,
        anchor: 'center',
      })
        .setLngLat([incident.coordinates.lng, incident.coordinates.lat])
        .addTo(map);

      markersRef.current.set(incident.id, marker);
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();
      popupsRef.current.forEach((p) => p.remove());
      popupsRef.current.clear();
    };
    // Only re-run when incidents array identity changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, incidents]);

  // ── Update selection visuals and tooltips ──
  useEffect(() => {
    if (!map) return;

    // Remove all popups first
    popupsRef.current.forEach((p) => p.remove());
    popupsRef.current.clear();

    markersRef.current.forEach((marker, id) => {
      const incident = incidents.find((i) => i.id === id);
      if (!incident) return;

      const el = marker.getElement();
      const isSelected = id === selectedId;
      const color = PRIORITY_COLORS[incident.priority]?.marker || PRIORITY_COLORS.medium.marker;

      // Change ONLY visual properties that don't affect clientWidth/clientHeight
      el.style.background = color;
      el.style.boxShadow = isSelected
        ? `0 2px 16px rgba(0,0,0,0.5), 0 0 0 2px ${color}40`
        : '0 2px 6px rgba(0,0,0,0.3)';
      el.style.outline = isSelected
        ? '3px solid rgba(255,255,255,0.9)'
        : '2px solid transparent';

      // Show popup for selected incident — separate DOM element, no measurement impact
      if (isSelected) {
        const popup = new mapboxgl.Popup({
          closeButton: false,
          closeOnClick: false,
          offset: 12,
          className: 'incident-marker-popup',
        })
          .setLngLat([incident.coordinates.lng, incident.coordinates.lat])
          .setHTML(`
            <div style="
              font-family: system-ui, sans-serif;
              font-size: 11px;
              font-weight: 600;
              color: #0F172A;
              padding: 2px 0;
            ">
              #${incident.sequenceId} · ${incident.title.length > 40 ? incident.title.slice(0, 40) + '…' : incident.title}
            </div>
          `)
          .addTo(map);

        popupsRef.current.set(id, popup);

      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, map]);
}
