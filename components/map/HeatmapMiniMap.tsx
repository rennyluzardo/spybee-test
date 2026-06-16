'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { Incident } from '@/lib/types';
import { MAPBOX_DEFAULTS } from '@/lib/constants';

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface HeatmapMiniMapProps {
  incidents: Incident[];
  height?: number;
}

export default function HeatmapMiniMap({
  incidents,
  height = 300,
}: HeatmapMiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: MAPBOX_DEFAULTS.center,
      zoom: 12.5,
      maxZoom: 18,
      minZoom: 10,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
      interactive: true,
    });

    map.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      'bottom-right'
    );

    map.on('load', () => {
      map.resize();

      // Build GeoJSON from all incident coordinates
      const geojson: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: incidents.map((inc) => ({
          type: 'Feature',
          properties: {
            id: inc.id,
            priority: inc.priority,
            title: inc.title,
            sequenceId: inc.sequenceId,
          },
          geometry: {
            type: 'Point',
            coordinates: [inc.coordinates.lng, inc.coordinates.lat],
          },
        })),
      };

      // Add source
      map.addSource('incidents', {
        type: 'geojson',
        data: geojson,
      });

      // ── Heatmap layer ──
      map.addLayer(
        {
          id: 'incidents-heat',
          type: 'heatmap',
          source: 'incidents',
          maxzoom: 18,
          paint: {
            'heatmap-weight': [
              'match',
              ['get', 'priority'],
              'high',
              1.4,
              'medium',
              0.8,
              'low',
              0.4,
              0.6,
            ],
            'heatmap-intensity': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0,
              1,
              14,
              2,
            ],
            'heatmap-color': [
              'interpolate',
              ['linear'],
              ['heatmap-density'],
              0,
              'rgba(33,102,172,0)',
              0.2,
              'rgb(103,169,207)',
              0.4,
              'rgb(209,229,240)',
              0.6,
              'rgb(253,219,199)',
              0.8,
              'rgb(239,138,98)',
              1,
              'rgb(178,24,43)',
            ],
            'heatmap-radius': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0,
              12,
              12,
              20,
              16,
              40,
            ],
            'heatmap-opacity': 0.85,
          },
        },
        'waterway-label'
      );

      // ── Point layer (visible at high zoom) ──
      map.addLayer(
        {
          id: 'incidents-point',
          type: 'circle',
          source: 'incidents',
          minzoom: 14,
          paint: {
            'circle-radius': [
              'match',
              ['get', 'priority'],
              'high',
              7,
              'medium',
              5,
              'low',
              4,
              5,
            ],
            'circle-color': [
              'match',
              ['get', 'priority'],
              'high',
              '#EF4444',
              'medium',
              '#F59E0B',
              'low',
              '#22C55E',
              '#3B82F6',
            ],
            'circle-opacity': 0.8,
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#ffffff',
          },
        },
        'incidents-heat'
      );

      // ── Fit bounds to show all incidents ──
      if (geojson.features.length > 0) {
        const bounds = new mapboxgl.LngLatBounds();
        geojson.features.forEach((f) => {
          const coords = (f.geometry as GeoJSON.Point).coordinates;
          bounds.extend(coords as [number, number]);
        });
        map.fitBounds(bounds, { padding: 50, maxZoom: 14, duration: 600 });
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [incidents]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height,
        borderRadius: 8,
        overflow: 'hidden',
        border: '1px solid #E2E8F0',
        position: 'relative',
      }}
    >
      {/* Legend overlay */}
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: 10,
          zIndex: 10,
          background: 'rgba(15,23,42,0.85)',
          borderRadius: 8,
          padding: '8px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontSize: 10, fontWeight: 700, color: '#CBD5E1', marginBottom: 2 }}>
          DENSIDAD
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 60,
              height: 8,
              borderRadius: 4,
              background:
                'linear-gradient(to right, rgba(33,102,172,0), rgb(103,169,207), rgb(209,229,240), rgb(253,219,199), rgb(239,138,98), rgb(178,24,43))',
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 8,
            color: '#94A3B8',
            width: 60,
          }}
        >
          <span>Baja</span>
          <span>Alta</span>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
            <span style={{ fontSize: 9, color: '#CBD5E1' }}>Crítica</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }} />
            <span style={{ fontSize: 9, color: '#CBD5E1' }}>Media</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
            <span style={{ fontSize: 9, color: '#CBD5E1' }}>Baja</span>
          </div>
        </div>
      </div>

      {/* Count badge */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 10,
          background: 'rgba(15,23,42,0.85)',
          borderRadius: 8,
          padding: '6px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          pointerEvents: 'none',
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 800, color: 'white' }}>
          {incidents.length}
        </span>
        <span style={{ fontSize: 9, color: '#94A3B8' }}>incidencias</span>
      </div>
    </div>
  );
}
