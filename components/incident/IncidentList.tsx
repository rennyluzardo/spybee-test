'use client';

import { Incident } from '@/lib/types';
import { PRIORITY_COLORS, PRIORITY_LABELS, STATUS_LABELS } from '@/lib/constants';

interface IncidentListProps {
  incidents: Incident[];
  selectedId: string | null;
  onSelect: (incident: Incident) => void;
}

export default function IncidentList({
  incidents,
  selectedId,
  onSelect,
}: IncidentListProps) {
  if (incidents.length === 0) {
    return (
      <div className="empty-state">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <p>No se encontraron incidencias</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {incidents.map((incident) => {
        const priorityColor = PRIORITY_COLORS[incident.priority];
        const isSelected = incident.id === selectedId;

        return (
          <div
            key={incident.id}
            className={`incident-list-item ${isSelected ? 'selected' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(incident);
            }}
          >
            <div className="incident-item-header">
              <span className="incident-item-id">#{incident.sequenceId}</span>
              <span
                className="badge"
                style={{
                  background: priorityColor.bg,
                  color: priorityColor.text,
                  border: `1px solid ${priorityColor.border}`,
                  fontSize: 10,
                  padding: '1px 8px',
                }}
              >
                {PRIORITY_LABELS[incident.priority]}
              </span>
            </div>
            <div className="incident-item-title">{incident.title}</div>
            <div className="incident-item-meta">
              <span className={`badge badge-status-${incident.status}`} style={{ fontSize: 10 }}>
                {STATUS_LABELS[incident.status]}
              </span>
              <span style={{ fontSize: 11, color: '#94A3B8' }}>
                {incident.type.name}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
