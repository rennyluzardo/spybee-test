'use client';

import { useState, useMemo, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import Dashboard from '@/components/dashboard/Dashboard';
import DateFilter from '@/components/dashboard/DateFilter';
import { useIncidentStore } from '@/store/incidentStore';
import { computeDashboardStats, filterIncidentsByDate } from '@/lib/mockData';
import { DateRange } from '@/lib/types';

export default function DashboardPage() {
  const incidents = useIncidentStore((s) => s.incidents);
  const initialized = useIncidentStore((s) => s.initialized);

  const [dateRange, setDateRange] = useState<DateRange>({
    preset: 'all',
    startDate: null,
    endDate: null,
  });

  // Filter by date range
  const filteredIncidents = useMemo(
    () => filterIncidentsByDate(incidents, dateRange),
    [incidents, dateRange]
  );

  // Compute KPIs on filtered data
  const stats = useMemo(
    () => computeDashboardStats(filteredIncidents),
    [filteredIncidents]
  );

  const handleDateChange = useCallback((range: DateRange) => {
    setDateRange(range);
  }, []);

  if (!initialized) return null;

  return (
    <AppShell currentPath="/dashboard">
      {/* Date filter bar — sticky directly in app-content (scroll container) */}
      <div
        className="filters-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          position: 'sticky' as const,
          top: 0,
          zIndex: 40,
          background: '#F8FAFC',
          padding: '12px 24px',
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748B' }}>
              Filtrar por fechas:
            </span>
          </div>
          <DateFilter value={dateRange} onChange={handleDateChange} />
        </div>
      </div>

      {/* Dashboard content */}
      <div
        style={{
          padding: '24px',
          maxWidth: 1400,
          width: '100%',
          margin: '0 auto',
        }}
      >
        <Dashboard stats={stats} incidents={filteredIncidents} />
      </div>
    </AppShell>
  );
}
