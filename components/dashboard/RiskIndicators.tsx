'use client';

import { useMemo } from 'react';
import { TypeRisk, Incident } from '@/lib/types';
import HeatmapMiniMap from '@/components/map/HeatmapMiniMap';

interface RiskProps {
  typeRisk: TypeRisk[];
  incidents: Incident[];
  overdueCount: number;
  approvalRate: number;
  highRate: number;
}

export default function RiskIndicators({
  typeRisk,
  incidents,
  overdueCount,
  approvalRate,
  highRate,
}: RiskProps) {
  const topRiskTypes = useMemo(
    () =>
      [...typeRisk]
        .sort((a, b) => {
          const scoreA = a.highRate + a.openRate;
          const scoreB = b.highRate + b.openRate;
          return scoreB - scoreA;
        })
        .slice(0, 6),
    [typeRisk]
  );

  const maxTypeTotal = Math.max(...topRiskTypes.map((t) => t.total), 1);

  return (
    <>
      {/* Risk KPI Cards */}
      <div className="dashboard-grid stats" style={{ marginBottom: 24 }}>
        <div className="stats-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="stats-label">Tasa de Alta Prioridad</div>
            <span style={{ color: '#EF4444', fontSize: 20, opacity: 0.7 }}>
              🔴
            </span>
          </div>
          <div className="stats-value" style={{ color: '#EF4444' }}>
            {highRate}%
          </div>
          <div className="stats-change">
            Del total de incidencias ({highRate} de cada 100)
          </div>
        </div>

        <div className="stats-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="stats-label">Vencidas Sin Resolver</div>
            <span style={{ color: '#F59E0B', fontSize: 20, opacity: 0.7 }}>
              ⏰
            </span>
          </div>
          <div className="stats-value" style={{ color: '#F59E0B' }}>
            {overdueCount}
          </div>
          <div className="stats-change">
            Incidencias con fecha de vencimiento pasada
          </div>
        </div>

        <div className="stats-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="stats-label">Tasa de Aprobación</div>
            <span style={{ color: '#8B5CF6', fontSize: 20, opacity: 0.7 }}>
              ✅
            </span>
          </div>
          <div className="stats-value" style={{ color: '#8B5CF6' }}>
            {approvalRate}%
          </div>
          <div className="stats-change">
            {approvalRate >= 50
              ? 'Más de la mitad han sido aprobadas'
              : 'Menos de la mitad han sido aprobadas'}
          </div>
        </div>

        <div className="stats-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="stats-label">Tipos en Riesgo</div>
            <span style={{ color: '#EF4444', fontSize: 20, opacity: 0.7 }}>
              ⚠️
            </span>
          </div>
          <div className="stats-value" style={{ color: '#EF4444' }}>
            {
              typeRisk.filter(
                (t) => t.highRate > 0.3 && t.openRate > 0.5
              ).length
            }
          </div>
          <div className="stats-change">
            Categorías con &gt;30% alta prioridad y &gt;50% abiertas
          </div>
        </div>
      </div>

      {/* Type Risk Matrix + Heatmap Map */}
      <div className="dashboard-grid charts" style={{ marginBottom: 24 }}>
        <div className="chart-card" style={{ padding: 20 }}>
          <h3 style={{ marginBottom: 6 }}>⚠️ Matriz de Riesgo por Tipo</h3>
          <p
            style={{
              fontSize: '0.75rem',
              color: '#94A3B8',
              marginBottom: 16,
            }}
          >
            Tipos con mayor tasa de alta prioridad y mayor cantidad abierta
          </p>
          <div className="bar-list">
            {topRiskTypes.map((t) => {
              const riskScore = t.highRate + t.openRate;
              const riskColor =
                riskScore > 1.2
                  ? '#EF4444'
                  : riskScore > 0.8
                    ? '#F59E0B'
                    : '#22C55E';
              return (
                <div className="bar-row" key={t.name}>
                  <span
                    className="bar-label"
                    style={{ fontSize: '0.75rem', minWidth: 110 }}
                  >
                    {t.name}
                  </span>
                  <div className="bar-track" style={{ height: 24 }}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(t.total / maxTypeTotal) * 100}%`,
                        background: riskColor,
                        opacity: 0.8,
                        display: 'flex',
                        alignItems: 'center',
                        paddingLeft: 8,
                        color: 'white',
                        fontSize: '0.65rem',
                        fontWeight: 600,
                      }}
                    >
                      {t.total} total
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      gap: 8,
                      fontSize: '0.7rem',
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ color: '#EF4444' }}>
                      {t.high} 🔴
                    </span>
                    <span style={{ color: '#64748B' }}>{t.open} abiertas</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real Heatmap Map */}
        <div className="chart-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px 0' }}>
            <h3 style={{ marginBottom: 4 }}>
              🗺️ Mapa de Calor de Incidencias
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#94A3B8', marginBottom: 12 }}>
              Concentración geográfica de incidentes en el proyecto
            </p>
          </div>
          <div style={{ margin: '0 0 0', padding: '0 0 0' }}>
            <HeatmapMiniMap
              incidents={incidents}
              height={340}
            />
          </div>
        </div>
      </div>
    </>
  );
}
