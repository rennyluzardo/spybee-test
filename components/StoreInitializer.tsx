'use client';

import { useEffect } from 'react';
import { useIncidentStore } from '@/store/incidentStore';
import { getAllIncidents } from '@/lib/mockData';

export default function StoreInitializer() {
  const initialize = useIncidentStore((s) => s.initialize);

  useEffect(() => {
    const data = getAllIncidents();
    initialize(data);
  }, [initialize]);

  return null;
}
