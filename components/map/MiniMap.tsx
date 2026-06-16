'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { PRIORITY_COLORS } from '@/lib/constants';

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface MiniMapProps {
  coordinates: { lat: number; lng: number } | null;
  onChange: (coords: { lat: number; lng: number }) => void;
  height?: number;
}

export default function MiniMap({
  coordinates,
  onChange,
  height = 200,
}: MiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const onChangeRef = useRef(onChange);

  // Keep callback ref fresh
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const defaultCenter: [number, number] = [-74.065, 4.682];

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: coordinates
        ? [coordinates.lng, coordinates.lat]
        : defaultCenter,
      zoom: coordinates ? 17 : 13,
      maxZoom: 19,
      minZoom: 10,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    });

    map.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      'bottom-right'
    );

    map.on('load', () => {
      map.resize();
    });

    // Marker — fixed-size container with centered inner circle
    const el = document.createElement('div');
    el.style.cssText = 'position: relative; width: 40px; height: 40px; cursor: pointer;';
    const dot = document.createElement('div');
    dot.style.cssText = `
      position: absolute; top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      width: 28px; height: 28px;
      background: ${PRIORITY_COLORS.medium.marker};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      pointer-events: none;
    `;
    el.appendChild(dot);

    const marker = new mapboxgl.Marker({ element: el, draggable: true, anchor: 'center' });
    markerRef.current = marker;

    if (coordinates) {
      marker.setLngLat([coordinates.lng, coordinates.lat]).addTo(map);
    }

    marker.on('dragend', () => {
      const lngLat = marker.getLngLat();
      onChangeRef.current({ lat: lngLat.lat, lng: lngLat.lng });
    });

    // Click on map to move marker
    map.on('click', (e) => {
      const lngLat = e.lngLat;
      marker.setLngLat([lngLat.lng, lngLat.lat]);
      if (!marker.getLngLat()) {
        marker.addTo(map);
      }
      onChangeRef.current({ lat: lngLat.lat, lng: lngLat.lng });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Only run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When coordinates change externally, update marker position
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;

    const c = coordinates;
    if (c) {
      const currentPos = markerRef.current.getLngLat();
      if (
        !currentPos ||
        Math.abs(currentPos.lat - c.lat) > 0.000001 ||
        Math.abs(currentPos.lng - c.lng) > 0.000001
      ) {
        markerRef.current.setLngLat([c.lng, c.lat]);
        if (!markerRef.current.getLngLat()) {
          markerRef.current.addTo(mapRef.current);
        }
        mapRef.current.flyTo({
          center: [c.lng, c.lat],
          zoom: 17,
          duration: 400,
        });
      }
    }
  }, [coordinates]);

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
    />
  );
}
