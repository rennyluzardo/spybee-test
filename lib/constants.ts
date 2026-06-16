export const MAPBOX_DEFAULTS = {
  style: 'mapbox://styles/mapbox/light-v11',
  center: [-74.065, 4.682] as [number, number],
  zoom: 13,
  maxZoom: 18,
  minZoom: 10,
};

export const PRIORITY_COLORS = {
  low: {
    marker: '#22C55E',
    bg: '#F0FDF4',
    text: '#166534',
    border: '#86EFAC',
  },
  medium: {
    marker: '#F59E0B',
    bg: '#FFFBEB',
    text: '#92400E',
    border: '#FCD34D',
  },
  high: {
    marker: '#EF4444',
    bg: '#FEF2F2',
    text: '#991B1B',
    border: '#FCA5A5',
  },
} as const;

export const STATUS_LABELS: Record<string, string> = {
  open: 'Abierta',
  on_pause: 'En Pausa',
  closed: 'Cerrada',
};

export const PRIORITY_LABELS: Record<string, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
};

export const APP_NAME = 'Spybee Incidencias';
