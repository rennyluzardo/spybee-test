'use client';

import { useMemo } from 'react';
import { DashboardStats, Incident } from '@/lib/types';
import { STATUS_LABELS, PRIORITY_LABELS } from '@/lib/constants';
import StatsCard from './StatsCard';
import TeamPerformance from './TeamPerformance';
import TrendsChart from './TrendsChart';
import RiskIndicators from './RiskIndicators';

interface DashboardProps {
  stats: DashboardStats;
  incidents: Incident[];
}

export default function Dashboard({ stats, incidents }: DashboardProps) {
  const statusPercentages = useMemo(() => {
    const total = stats.total || 1;
    return {
      open: (stats.byStatus.open / total) * 100,
      on_pause: (stats.byStatus.on_pause / total) * 100,
      closed: (stats.byStatus.closed / total) * 100,
    };
  }, [stats]);

  const priorityData = useMemo(() => {
    return Object.entries(stats.byPriority)
      .map(([key, count]) => ({
        key,
        label: PRIORITY_LABELS[key] || key,
        count,
        percentage: stats.total > 0 ? (count / stats.total) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [stats]);

  const typeRanking = useMemo(() => {
    return Object.entries(stats.byType)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [stats]);

  const projectData = useMemo(() => {
    // Compute status breakdown per project from raw incidents
    const map = new Map<string, { total: number; open: number; on_pause: number; closed: number }>();
    incidents.forEach((inc) => {
      const name = inc.project.name;
      if (!map.has(name)) {
        map.set(name, { total: 0, open: 0, on_pause: 0, closed: 0 });
      }
      const p = map.get(name)!;
      p.total++;
      if (inc.status === 'open') p.open++;
      else if (inc.status === 'on_pause') p.on_pause++;
      else if (inc.status === 'closed') p.closed++;
    });
    return Array.from(map.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.total - a.total);
  }, [incidents]);

  const maxTypeCount = Math.max(...typeRanking.map((t) => t.count), 1);
  const maxPriorityCount = Math.max(...priorityData.map((p) => p.count), 1);

  return (
    <div>
      <p
        style={{
          fontSize: '0.875rem',
          color: '#64748B',
          marginBottom: 24,
        }}
      >
        Resumen global de incidencias · Desempeño del equipo · Tendencias y
        riesgos del proyecto
      </p>

      {/* ═══ KPI Cards ═══ */}
      <div className="dashboard-grid stats" style={{ marginBottom: 24 }}>
        <StatsCard
          label="Total Incidencias"
          value={stats.total}
          icon={
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
            </svg>
          }
          color="#2563EB"
        />
        <StatsCard
          label="Abiertas"
          value={stats.byStatus.open + stats.byStatus.on_pause}
          change={`${stats.byStatus.open} abiertas, ${stats.byStatus.on_pause} en pausa`}
          icon={
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          color="#F59E0B"
        />
        <StatsCard
          label="Urgentes"
          value={stats.openUrgent}
          change="Alta prioridad sin resolver"
          icon={
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          }
          color="#EF4444"
        />
        <StatsCard
          label="Cerradas"
          value={stats.byStatus.closed}
          change={`${stats.closedRate}% del total`}
          icon={
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          color="#22C55E"
        />
        <StatsCard
          label="Tiempo Promedio"
          value={`${stats.avgResolutionDays} días`}
          change="Resolución de cerradas"
          icon={
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          color="#8B5CF6"
        />
      </div>

      {/* ═══ Status & Priority ═══ */}
      <div className="dashboard-grid full" style={{ marginBottom: 24 }}>
        <div className="status-bar-section">
          <h3>Estado General de Incidencias</h3>
          <div className="status-bar">
            <div
              className="bar-segment bar-segment-open"
              style={{ width: `${statusPercentages.open}%` }}
            />
            <div
              className="bar-segment bar-segment-on_pause"
              style={{ width: `${statusPercentages.on_pause}%` }}
            />
            <div
              className="bar-segment bar-segment-closed"
              style={{ width: `${statusPercentages.closed}%` }}
            />
          </div>
          <div className="status-legend">
            <div className="legend-item">
              <span className="dot" style={{ background: '#2563EB' }} />
              Abiertas ({stats.byStatus.open})
            </div>
            <div className="legend-item">
              <span className="dot" style={{ background: '#F59E0B' }} />
              En Pausa ({stats.byStatus.on_pause})
            </div>
            <div className="legend-item">
              <span className="dot" style={{ background: '#22C55E' }} />
              Cerradas ({stats.byStatus.closed})
            </div>
          </div>
        </div>
      </div>

      {/* ═══ Prioridad & Tipos ═══ */}
      <div className="dashboard-grid charts" style={{ marginBottom: 24 }}>
        <div className="chart-card">
          <h3>Por Prioridad</h3>
          <div className="bar-list">
            {priorityData.map((item) => (
              <div className="bar-row" key={item.key}>
                <span className="bar-label">{item.label}</span>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${item.key}`}
                    style={{
                      width: `${(item.count / maxPriorityCount) * 100}%`,
                    }}
                  />
                </div>
                <span className="bar-count">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="chart-card">
          <h3>Tipos más Frecuentes</h3>
          <div className="bar-list">
            {typeRanking.map((item) => (
              <div className="bar-row" key={item.name}>
                <span className="bar-label">{item.name}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill default"
                    style={{
                      width: `${(item.count / maxTypeCount) * 100}%`,
                    }}
                  />
                </div>
                <span className="bar-count">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ TRENDS ═══ */}
      <TrendsChart trends={stats.monthlyTrends} />

      {/* ═══ TEAM PERFORMANCE ═══ */}
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{
            fontSize: '1rem',
            fontWeight: 700,
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          👥 Desempeño del Equipo
        </h2>
        <TeamPerformance members={stats.teamPerformance} />
      </div>

      {/* ═══ RISK & LOCATION ═══ */}
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{
            fontSize: '1rem',
            fontWeight: 700,
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          🚨 Riesgos y Alertas
        </h2>
        <RiskIndicators
          typeRisk={stats.typeRisk}
          incidents={incidents}
          overdueCount={stats.overdueCount}
          approvalRate={stats.approvalRate}
          highRate={stats.highRate}
        />
      </div>

      {/* ═══ Project Breakdown ═══ */}
      <div className="dashboard-grid full">
        <div className="chart-card" style={{ padding: 20, overflow: 'hidden' }}>
          <h3 style={{ marginBottom: 4 }}>📋 Desglose por Proyecto</h3>
          <p style={{ fontSize: '0.75rem', color: '#94A3B8', marginBottom: 16 }}>
            {projectData.length} proyecto{projectData.length !== 1 ? 's' : ''} — resumen de estado por proyecto
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                  <th style={{ textAlign: 'left', padding: '8px 12px', fontWeight: 700, color: '#64748B', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Proyecto</th>
                  <th style={{ textAlign: 'right', padding: '8px 12px', fontWeight: 700, color: '#64748B', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total</th>
                  <th style={{ textAlign: 'right', padding: '8px 12px', fontWeight: 700, color: '#2563EB', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Abiertas</th>
                  <th style={{ textAlign: 'right', padding: '8px 12px', fontWeight: 700, color: '#F59E0B', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>En Pausa</th>
                  <th style={{ textAlign: 'right', padding: '8px 12px', fontWeight: 700, color: '#22C55E', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Cerradas</th>
                  <th style={{ textAlign: 'right', padding: '8px 12px', fontWeight: 700, color: '#64748B', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>% Resuelto</th>
                </tr>
              </thead>
              <tbody>
                {projectData.map((p, i) => {
                  const pct = p.total > 0 ? Math.round((p.closed / p.total) * 100) : 0;
                  return (
                    <tr
                      key={p.name}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        background: i % 2 === 0 ? 'transparent' : '#F8FAFC',
                      }}
                    >
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>{p.name}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700 }}>{p.total}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#2563EB', fontWeight: 600 }}>{p.open}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#F59E0B', fontWeight: 600 }}>{p.on_pause}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#22C55E', fontWeight: 600 }}>{p.closed}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '2px 10px',
                            borderRadius: 999,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: pct >= 50 ? '#DCFCE7' : pct >= 30 ? '#FEF3C7' : '#FEF2F2',
                            color: pct >= 50 ? '#166534' : pct >= 30 ? '#92400E' : '#991B1B',
                          }}
                        >
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
