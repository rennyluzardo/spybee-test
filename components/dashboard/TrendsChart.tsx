'use client';

import { useMemo } from 'react';
import { MonthlyTrend } from '@/lib/types';

interface Props {
  trends: MonthlyTrend[];
}

export default function TrendsChart({ trends }: Props) {
  const maxTotal = Math.max(...trends.map((t) => t.total), 1);

  // Month labels short
  const monthLabels: Record<string, string> = {
    '01': 'Ene',
    '02': 'Feb',
    '03': 'Mar',
    '04': 'Abr',
    '05': 'May',
    '06': 'Jun',
    '07': 'Jul',
    '08': 'Ago',
    '09': 'Sep',
    '10': 'Oct',
    '11': 'Nov',
    '12': 'Dic',
  };

  const formatMonth = (m: string) => {
    const parts = m.split('-');
    return monthLabels[parts[1]] || parts[1];
  };

  // Calculate trend direction
  const trend = useMemo(() => {
    if (trends.length < 2) return { direction: 'stable', pct: 0 };
    const last = trends[trends.length - 1];
    const prev = trends[trends.length - 2];
    if (prev.total === 0) return { direction: 'stable', pct: 0 };
    const pct = Math.round(((last.total - prev.total) / prev.total) * 100);
    return {
      direction: pct > 10 ? 'up' : pct < -10 ? 'down' : 'stable',
      pct,
    };
  }, [trends]);

  return (
    <div
      className="dashboard-grid full"
      style={{ marginBottom: 24 }}
    >
      <div className="chart-card" style={{ padding: 20 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <div>
            <h3 style={{ margin: 0 }}>📈 Tendencias Mensuales</h3>
            <p style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: 2 }}>
              Evolución de incidencias en los últimos meses
            </p>
          </div>
          <div
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              fontSize: '0.75rem',
              fontWeight: 600,
              background:
                trend.direction === 'up'
                  ? '#FEF2F2'
                  : trend.direction === 'down'
                    ? '#F0FDF4'
                    : '#F8FAFC',
              color:
                trend.direction === 'up'
                  ? '#991B1B'
                  : trend.direction === 'down'
                    ? '#166534'
                    : '#64748B',
            }}
          >
            {trend.direction === 'up'
              ? `↑ ${Math.abs(trend.pct)}% vs mes anterior`
              : trend.direction === 'down'
                ? `↓ ${Math.abs(trend.pct)}% vs mes anterior`
                : '→ Estable'}
          </div>
        </div>

        {/* Bar Chart */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 8,
            height: 160,
            paddingTop: 8,
          }}
        >
          {trends.map((t) => {
            const totalHeight = (t.total / maxTotal) * 140;
            const closedHeight = totalHeight * (t.closed / (t.total || 1));
            const highHeight = totalHeight * (t.high / (t.total || 1));
            return (
              <div
                key={t.month}
                style={{
                  flex: 1,
                  height: 160,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 2,
                  position: 'relative',
                }}
              >
                {/* Stacked bars */}
                <div
                  style={{
                    width: '100%',
                    maxWidth: 40,
                    borderRadius: '4px 4px 0 0',
                    height: closedHeight || 2,
                    background: '#22C55E',
                    opacity: 0.8,
                    transition: 'height 400ms ease',
                    minHeight: closedHeight > 0 ? 2 : 0,
                  }}
                  title={`Cerradas: ${t.closed}`}
                />
                <div
                  style={{
                    width: '100%',
                    maxWidth: 40,
                    borderRadius: t.total === closedHeight ? '4px 4px 0 0' : 0,
                    height: totalHeight - closedHeight || 2,
                    background: '#3B82F6',
                    opacity: 0.7,
                    transition: 'height 400ms ease',
                    minHeight: totalHeight - closedHeight > 0 ? 2 : 0,
                    position: 'relative',
                  }}
                  title={`Abiertas: ${t.total - t.closed}`}
                >
                  {/* High priority overlay */}
                  {highHeight > 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: `${(t.high / (t.total || 1)) * 100}%`,
                        background: '#EF4444',
                        borderRadius: '4px 4px 0 0',
                        opacity: 0.9,
                      }}
                      title={`Alta: ${t.high}`}
                    />
                  )}
                </div>
                {/* Label */}
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    color: '#94A3B8',
                    marginTop: 4,
                  }}
                >
                  {formatMonth(t.month)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div
          className="status-legend"
          style={{ marginTop: 16, justifyContent: 'center' }}
        >
          <div className="legend-item">
            <span
              className="dot"
              style={{ background: '#22C55E' }}
            />
            Cerradas
          </div>
          <div className="legend-item">
            <span
              className="dot"
              style={{ background: '#3B82F6' }}
            />
            Abiertas
          </div>
          <div className="legend-item">
            <span
              className="dot"
              style={{ background: '#EF4444' }}
            />
            Alta Prioridad
          </div>
          <div className="legend-item">
            <span
              className="dot"
              style={{ background: '#94A3B8' }}
            />
            Total: {trends.reduce((a, t) => a + t.total, 0)}
          </div>
        </div>
      </div>
    </div>
  );
}
