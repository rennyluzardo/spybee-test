'use client';

import { Incident } from '@/lib/types';
import { PRIORITY_COLORS, PRIORITY_LABELS, STATUS_LABELS } from '@/lib/constants';

interface IncidentDetailProps {
  incident: Incident;
  onClose: () => void;
}

export default function IncidentDetail({ incident, onClose }: IncidentDetailProps) {
  const priorityColor = PRIORITY_COLORS[incident.priority];
  const formattedDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
      <div className="detail-header">
        <div className="detail-title-area">
          <div className="detail-id">#{incident.sequenceId}</div>
          <h2>{incident.title}</h2>
        </div>
        <button className="btn btn-ghost btn-icon" onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="detail-body">
        {/* Status & Priority */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <span className={`badge badge-status-${incident.status}`}>
            {STATUS_LABELS[incident.status]}
          </span>
          <span
            className="badge"
            style={{
              background: priorityColor.bg,
              color: priorityColor.text,
              border: `1px solid ${priorityColor.border}`,
            }}
          >
            {PRIORITY_LABELS[incident.priority]}
          </span>
        </div>

        {/* Description */}
        <div className="detail-section">
          <div className="detail-section-title">Descripción</div>
          <p>{incident.description}</p>
        </div>

        {/* Metadata Grid */}
        <div className="detail-section">
          <div className="detail-section-title">Detalles</div>
          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <label>Tipo</label>
              <span>{incident.type.name}</span>
            </div>
            <div className="detail-meta-item">
              <label>Ubicación</label>
              <span>{incident.locationDescription}</span>
            </div>
            <div className="detail-meta-item">
              <label>Proyecto</label>
              <span>{incident.project.name}</span>
            </div>
            <div className="detail-meta-item">
              <label>Creada</label>
              <span>{formattedDate(incident.createdAt)}</span>
            </div>
            {incident.closingDate && (
              <div className="detail-meta-item">
                <label>Cerrada</label>
                <span>{formattedDate(incident.closingDate)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Owner */}
        <div className="detail-section">
          <div className="detail-section-title">Responsable</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src={incident.owner.avatarUrl}
              alt={incident.owner.name}
              style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
            />
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{incident.owner.name}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{incident.owner.email}</div>
            </div>
          </div>
        </div>

        {/* Assignees */}
        {incident.assignees.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Asignados ({incident.assignees.length})</div>
            <div className="detail-avatars">
              {incident.assignees.map((assignee) => (
                <div
                  key={assignee.id}
                  title={assignee.name}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <img
                    src={assignee.avatarUrl}
                    alt={assignee.name}
                    style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <span style={{ fontSize: '0.8125rem' }}>{assignee.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Observers */}
        {incident.observers.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Observadores ({incident.observers.length})</div>
            <div className="detail-avatars">
              {incident.observers.map((observer) => (
                <div
                  key={observer.id}
                  title={observer.name}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <img
                    src={observer.avatarUrl}
                    alt={observer.name}
                    style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <span style={{ fontSize: '0.8125rem' }}>{observer.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {incident.tags.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Etiquetas</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {incident.tags.map((tag) => (
                <span
                  key={tag.id}
                  style={{
                    padding: '2px 10px',
                    borderRadius: 999,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    background: tag.color + '20',
                    color: tag.color,
                    border: `1px solid ${tag.color}40`,
                  }}
                >
                  {tag.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Media */}
        {incident.media.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Evidencia ({incident.media.length})</div>
            <div className="detail-media-grid">
              {incident.media.map((m) => (
                <div key={m.id} className="media-item">
                  {m.type === 'video' ? (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#F1F5F9',
                        color: '#94A3B8',
                        fontSize: '0.75rem',
                      }}
                    >
                      🎬 {m.name}
                    </div>
                  ) : (
                    <img src={m.url} alt={m.name} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
