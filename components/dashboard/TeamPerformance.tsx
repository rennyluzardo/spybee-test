'use client';

import { useMemo } from 'react';
import { TeamMemberStats } from '@/lib/types';

interface Props {
  members: TeamMemberStats[];
}

export default function TeamPerformance({ members }: Props) {
  // Rankings
  const topReporters = useMemo(
    () => [...members].sort((a, b) => b.reported - a.reported).slice(0, 6),
    [members]
  );
  const topResolvers = useMemo(
    () =>
      [...members]
        .filter((m) => m.resolved > 0)
        .sort((a, b) => b.resolved - a.resolved)
        .slice(0, 6),
    [members]
  );
  const fastestResolvers = useMemo(
    () =>
      [...members]
        .filter((m) => m.resolved > 0)
        .sort((a, b) => a.avgResolutionDays - b.avgResolutionDays)
        .slice(0, 6),
    [members]
  );
  const topWorkload = useMemo(
    () =>
      [...members]
        .sort((a, b) => b.currentWorkload - a.currentWorkload)
        .slice(0, 6),
    [members]
  );

  const maxReported = Math.max(...members.map((m) => m.reported), 1);
  const maxWorkload = Math.max(...members.map((m) => m.currentWorkload), 1);

  return (
    <div className="dashboard-grid charts">
      {/* Top Reporters */}
      <div className="chart-card" style={{ padding: 20 }}>
        <h3 style={{ marginBottom: 6 }}>📊 Quien Reporta Más</h3>
        <p
          style={{
            fontSize: '0.75rem',
            color: '#94A3B8',
            marginBottom: 16,
          }}
        >
          Miembros con más incidencias reportadas
        </p>
        <div className="bar-list">
          {topReporters.map((m, i) => (
            <div className="bar-row" key={m.name}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  minWidth: 140,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: i < 3 ? '#2563EB' : '#94A3B8',
                    width: 16,
                  }}
                >
                  #{i + 1}
                </span>
                <img
                  src={m.avatarUrl}
                  alt={m.name}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
                <span
                  className="bar-label"
                  style={{ minWidth: 0, fontSize: '0.75rem' }}
                >
                  {m.name.split(' ')[0]}
                </span>
              </div>
              <div className="bar-track" style={{ height: 20 }}>
                <div
                  className="bar-fill default"
                  style={{
                    width: `${(m.reported / maxReported) * 100}%`,
                    background: i === 0 ? '#2563EB' : '#60A5FA',
                  }}
                />
              </div>
              <span className="bar-count" style={{ fontSize: '0.75rem' }}>
                {m.reported}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Current Workload */}
      <div className="chart-card" style={{ padding: 20 }}>
        <h3 style={{ marginBottom: 6 }}>⚡ Carga Actual de Trabajo</h3>
        <p
          style={{
            fontSize: '0.75rem',
            color: '#94A3B8',
            marginBottom: 16,
          }}
        >
          Incidencias abiertas asignadas por persona
        </p>
        <div className="bar-list">
          {topWorkload.map((m, i) => (
            <div className="bar-row" key={m.name}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  minWidth: 140,
                  flexShrink: 0,
                }}
              >
                <img
                  src={m.avatarUrl}
                  alt={m.name}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
                <span
                  className="bar-label"
                  style={{ minWidth: 0, fontSize: '0.75rem' }}
                >
                  {m.name.split(' ')[0]}
                </span>
              </div>
              <div className="bar-track" style={{ height: 20 }}>
                <div
                  className="bar-fill open"
                  style={{
                    width: `${(m.currentWorkload / maxWorkload) * 100}%`,
                    background:
                      m.currentWorkload > 35
                        ? '#EF4444'
                        : m.currentWorkload > 30
                          ? '#F59E0B'
                          : '#22C55E',
                  }}
                />
              </div>
              <span className="bar-count" style={{ fontSize: '0.75rem' }}>
                {m.currentWorkload}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Resolvers */}
      <div className="chart-card" style={{ padding: 20 }}>
        <h3 style={{ marginBottom: 6 }}>🏆 Quien Resuelve Más</h3>
        <p
          style={{
            fontSize: '0.75rem',
            color: '#94A3B8',
            marginBottom: 16,
          }}
        >
          Miembros con más incidencias cerradas
        </p>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {topResolvers.map((m, i) => (
            <div
              key={m.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 12px',
                borderRadius: 8,
                background: i === 0 ? '#FFFBEB' : 'transparent',
                border:
                  i === 0 ? '1px solid #FDE68A' : '1px solid transparent',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background:
                    i === 0
                      ? '#F59E0B'
                      : i === 1
                        ? '#94A3B8'
                        : i === 2
                          ? '#B45309'
                          : '#E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: i <= 2 ? 'white' : '#64748B',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <img
                src={m.avatarUrl}
                alt={m.name}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  objectFit: 'cover',
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {m.name.split(' ')[0]}
                </div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    color: '#94A3B8',
                  }}
                >
                  {m.resolved} cerradas · Ø {m.avgResolutionDays} días
                </div>
              </div>
              <div
                style={{
                  textAlign: 'right',
                }}
              >
                <div
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: '#0F172A',
                    lineHeight: 1.2,
                  }}
                >
                  {m.resolved}
                </div>
                <div
                  style={{
                    fontSize: '0.65rem',
                    color: '#94A3B8',
                  }}
                >
                  resueltas
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fastest Resolvers */}
      <div className="chart-card" style={{ padding: 20 }}>
        <h3 style={{ marginBottom: 6 }}>⚡ Más Rápidos Resolviendo</h3>
        <p
          style={{
            fontSize: '0.75rem',
            color: '#94A3B8',
            marginBottom: 16,
          }}
        >
          Mejor tiempo promedio de resolución
        </p>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {fastestResolvers.map((m, i) => (
            <div
              key={m.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 12px',
                borderRadius: 8,
                background: i === 0 ? '#F0FDF4' : 'transparent',
                border:
                  i === 0 ? '1px solid #86EFAC' : '1px solid transparent',
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: '#F0FDF4',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    color: '#166534',
                  }}
                >
                  {m.avgResolutionDays}
                </span>
                <span
                  style={{
                    fontSize: '0.55rem',
                    color: '#166534',
                    lineHeight: 1,
                  }}
                >
                  días
                </span>
              </div>
              <img
                src={m.avatarUrl}
                alt={m.name}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  objectFit: 'cover',
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                  }}
                >
                  {m.name.split(' ')[0]}
                </div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    color: '#94A3B8',
                  }}
                >
                  {m.resolved} resueltas
                </div>
              </div>
              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  color: '#22C55E',
                }}
              >
                {m.avgResolutionDays < 12
                  ? '🚀 Rápido'
                  : m.avgResolutionDays < 16
                    ? '✅ Normal'
                    : '🐢 Lento'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
