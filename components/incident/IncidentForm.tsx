'use client';

import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useIncidentStore } from '@/store/incidentStore';
import { useRouter } from 'next/navigation';
import { getAllUsers, getAllTags, getAllProjects } from '@/lib/mockData';
import type { User, Tag } from '@/lib/types';
import MiniMap from '@/components/map/MiniMap';

interface IncidentFormProps {
  position?: { lat: number; lng: number };
  onClose?: () => void;
  embedded?: boolean;
}

const INCIDENT_TYPES = [
  { key: 'plumbing', name: 'Hidrosanitario' },
  { key: 'coordination', name: 'Coordinación de Diseños' },
  { key: 'electric', name: 'Eléctrico' },
  { key: 'infrastructure', name: 'Infraestructura' },
  { key: 'safety', name: 'Prevención de Riesgos' },
  { key: 'structural', name: 'Estructural' },
  { key: 'materials', name: 'Materiales' },
  { key: 'masonry', name: 'Mampostería' },
  { key: 'architectural', name: 'Arquitectónico' },
  { key: 'excavation', name: 'Excavación' },
  { key: 'general', name: 'Observación General' },
];

// ─── Multi-Select Combo-box ────────────────────────────────────────────────
function UserCombobox({
  users,
  selectedIds,
  onChange,
  placeholder,
}: {
  users: User[];
  selectedIds: Set<string>;
  onChange: (ids: Set<string>) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };

  const selectedUsers = users.filter((u) => selectedIds.has(u.id));

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        className="form-select"
        onClick={() => setOpen(!open)}
        style={{
          textAlign: 'left',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          minHeight: 40,
        }}
      >
        <span style={{ color: selectedUsers.length ? '#0F172A' : '#94A3B8', fontSize: '0.875rem' }}>
          {selectedUsers.length
            ? selectedUsers.map((u) => u.name.split(' ')[0]).join(', ')
            : placeholder}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{
            flexShrink: 0,
            transition: 'transform 200ms ease',
            transform: open ? 'rotate(180deg)' : 'rotate(0)',
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 299 }}
            onClick={() => setOpen(false)}
          />
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: 4,
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
              zIndex: 300,
              maxHeight: 220,
              overflowY: 'auto',
            }}
          >
            {users.map((user) => (
              <label
                key={user.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontSize: '0.8125rem',
                  background: selectedIds.has(user.id) ? '#EFF6FF' : 'transparent',
                  transition: 'background 100ms ease',
                }}
                onMouseEnter={(e) => { if (!selectedIds.has(user.id)) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = selectedIds.has(user.id) ? '#EFF6FF' : 'transparent'; }}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.has(user.id)}
                  onChange={() => toggle(user.id)}
                  style={{ accentColor: '#2563EB' }}
                />
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover' }}
                />
                <span style={{ flex: 1, fontWeight: selectedIds.has(user.id) ? 600 : 400 }}>
                  {user.name}
                </span>
                <span style={{ fontSize: '0.7rem', color: '#94A3B8' }}>{user.email.split('@')[0]}</span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function TagCombobox({
  tags,
  selectedIds,
  onChange,
}: {
  tags: Tag[];
  selectedIds: Set<string>;
  onChange: (ids: Set<string>) => void;
}) {
  const [open, setOpen] = useState(false);

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };

  const selectedTags = tags.filter((t) => selectedIds.has(t.id));

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        className="form-select"
        onClick={() => setOpen(!open)}
        style={{
          textAlign: 'left',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          minHeight: 40,
        }}
      >
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {selectedTags.length
            ? selectedTags.map((t) => (
                <span
                  key={t.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '1px 8px',
                    borderRadius: 999,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    background: t.color + '20',
                    color: t.color,
                    border: `1px solid ${t.color}40`,
                  }}
                >
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: t.color, display: 'inline-block' }} />
                  {t.name}
                </span>
              ))
            : <span style={{ color: '#94A3B8', fontSize: '0.875rem' }}>Seleccionar etiquetas...</span>}
        </div>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{
            flexShrink: 0,
            transition: 'transform 200ms ease',
            transform: open ? 'rotate(180deg)' : 'rotate(0)',
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 299 }}
            onClick={() => setOpen(false)}
          />
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: 4,
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
              zIndex: 300,
              maxHeight: 220,
              overflowY: 'auto',
            }}
          >
            {tags.map((tag) => (
              <label
                key={tag.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontSize: '0.8125rem',
                  background: selectedIds.has(tag.id) ? '#F8FAFC' : 'transparent',
                  transition: 'background 100ms ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.has(tag.id)}
                  onChange={() => toggle(tag.id)}
                  style={{ accentColor: tag.color }}
                />
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: tag.color,
                    display: 'inline-block',
                    flexShrink: 0,
                  }}
                />
                <span style={{ flex: 1, fontWeight: selectedIds.has(tag.id) ? 600 : 400 }}>
                  {tag.name}
                </span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Form Section Header ────────────────────────────────────────────────────
function SectionTitle({ title }: { title: string }) {
  return (
    <div
      style={{
        fontSize: '0.7rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: '#94A3B8',
        marginBottom: 12,
        marginTop: 4,
        paddingBottom: 6,
        borderBottom: '1px solid #F1F5F9',
      }}
    >
      {title}
    </div>
  );
}

// ─── Component ──────────────────────────────────────────────────────────────
function getLocationFromBrowser(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ lat: 4.682, lng: -74.065 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve({ lat: 4.682, lng: -74.065 }),
      { timeout: 5000 }
    );
  });
}

export default function IncidentForm({ position, onClose, embedded = false }: IncidentFormProps) {
  const router = useRouter();
  const { createIncident } = useIncidentStore();

  // ── Reference data ──────────────────────────────────────────────────────
  const allUsers = useMemo(() => getAllUsers(), []);
  const allTags = useMemo(() => getAllTags(), []);
  const allProjects = useMemo(() => getAllProjects(), []);

  // ── Form state ──────────────────────────────────────────────────────────
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | ''>('');
  const [projectId, setProjectId] = useState(allProjects[0]?.id || '');

  // Location
  const [locationDescription, setLocationDescription] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(position || null);
  const [isLocating, setIsLocating] = useState(false);

  // People
  const [assigneeIds, setAssigneeIds] = useState<Set<string>>(new Set());
  const [observerIds, setObserverIds] = useState<Set<string>>(new Set());

  // Meta
  const [tagIds, setTagIds] = useState<Set<string>>(new Set());
  const [dueDate, setDueDate] = useState('');

  // Media
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [mediaTab, setMediaTab] = useState<'media' | 'docs'>('media');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState<
    'title' | 'description' | 'category' | 'priority' | 'dueDate' | 'location' | null
  >(null);

  // Refs for focusing / scrolling to fields in error
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const dueDateRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const isEmbedded = embedded;

  // ── Toggle helpers ──────────────────────────────────────────────────────
  const handleGetLocation = useCallback(async () => {
    setIsLocating(true);
    try {
      const pos = await getLocationFromBrowser();
      setCoordinates(pos);
    } finally {
      setIsLocating(false);
    }
  }, []);

  // ── File handling ───────────────────────────────────────────────────────
  const isMediaFile = (file: File) =>
    file.type.startsWith('image/') || file.type.startsWith('video/');

  const addFiles = useCallback((files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    setSelectedFiles((prev) => {
      const existing = new Set(prev.map((f) => `${f.name}_${f.size}`));
      const deduped = incoming.filter((f) => !existing.has(`${f.name}_${f.size}`));
      return [...prev, ...deduped];
    });
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
      e.target.value = '';
    }
  };

  const removeFile = (file: File) => {
    setSelectedFiles((prev) => prev.filter((f) => f !== file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  };

  const mediaFiles = selectedFiles.filter(isMediaFile);
  const docFiles = selectedFiles.filter((f) => !isMediaFile(f));
  const tabFiles = mediaTab === 'media' ? mediaFiles : docFiles;
  const formatBytes = (size: number) =>
    size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(1)} MB`;

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorField(null);

    if (!title.trim()) {
      setError('El título es obligatorio para crear la incidencia.');
      setErrorField('title');
      requestAnimationFrame(() => {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        titleRef.current?.focus();
      });
      return;
    }
    if (!description.trim()) {
      setError('La descripción es obligatoria para crear la incidencia.');
      setErrorField('description');
      requestAnimationFrame(() => {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        descriptionRef.current?.focus();
      });
      return;
    }
    if (!type) {
      setError('Debes seleccionar una categoría.');
      setErrorField('category');
      requestAnimationFrame(() => {
        categoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }
    if (!priority) {
      setError('Debes seleccionar una prioridad.');
      setErrorField('priority');
      requestAnimationFrame(() => {
        categoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }
    if (!dueDate) {
      setError('La fecha de vencimiento es obligatoria.');
      setErrorField('dueDate');
      requestAnimationFrame(() => {
        dueDateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }
    if (!coordinates) {
      setError('Debes seleccionar una ubicación en el mapa o usar el botón Mi Ubicación.');
      setErrorField('location');
      requestAnimationFrame(() => {
        locationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));

    const project = allProjects.find((p) => p.id === projectId) || allProjects[0];

    const media = selectedFiles.map((f) => ({
      id: `media_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      type: (f.type.startsWith('video')
        ? 'video'
        : f.type.startsWith('image')
          ? 'image'
          : 'document') as 'image' | 'video' | 'document',
      format: f.name.split('.').pop() || '',
      size: f.size,
      status: 'uploaded',
      url: URL.createObjectURL(f),
    }));

    createIncident({
      title: title.trim(),
      description: description.trim(),
      type,
      priority,
      project,
      coordinates,
      locationDescription: locationDescription.trim(),
      media,
      assignees: allUsers.filter((u) => assigneeIds.has(u.id)),
      observers: allUsers.filter((u) => observerIds.has(u.id)),
      tags: allTags.filter((t) => tagIds.has(t.id)),
      dueDate: dueDate || null,
      whatsappOwner: null,
    });

    setIsSubmitting(false);

    if (onClose) {
      onClose();
    } else {
      router.push('/');
    }
  };

  const handleClose = () => {
    if (onClose) onClose();
    else router.push('/');
  };

  // Escape key closes the modal
  useEffect(() => {
    if (isEmbedded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onClose) onClose();
        else router.push('/');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isEmbedded, onClose, router]);

  return (
    <div className={isEmbedded ? '' : 'modal-overlay'} onClick={handleClose}>
      <div
        className={isEmbedded ? '' : 'modal-content'}
        onClick={(e) => e.stopPropagation()}
        style={isEmbedded ? {} : { maxWidth: 640 }}
      >
        {!isEmbedded && (
          <div className="modal-header">
            <h2>Nueva Incidencia</h2>
            <button className="btn-close" onClick={handleClose}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className={isEmbedded ? '' : 'modal-body'}>
            {error && (
              <div ref={errorRef} className="form-alert form-alert--error" role="alert">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* ── Información Básica ─────────────────────────────── */}
            <SectionTitle title="Información Básica" />

            <div className="form-group">
              <label htmlFor="title">Título *</label>
              <input
                ref={titleRef}
                id="title"
                className={`form-input ${errorField === 'title' ? 'form-input--error' : ''}`}
                type="text"
                placeholder="Describe la incidencia brevemente"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorField === 'title') {
                    setError('');
                    setErrorField(null);
                  }
                }}
                maxLength={100}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Descripción *</label>
              <textarea
                ref={descriptionRef}
                id="description"
                className={`form-textarea ${errorField === 'description' ? 'form-input--error' : ''}`}
                placeholder="Describe el problema con más detalle..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errorField === 'description') {
                    setError('');
                    setErrorField(null);
                  }
                }}
                rows={3}
              />
            </div>

            <div ref={categoryRef} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label htmlFor="type">Categoría *</label>
                <select
                  id="type"
                  className={`form-select ${errorField === 'category' ? 'form-input--error' : ''}`}
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    if (errorField === 'category') {
                      setError('');
                      setErrorField(null);
                    }
                  }}
                >
                  <option value="" disabled>
                    Seleccionar categoría
                  </option>
                  {INCIDENT_TYPES.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="priority">Prioridad *</label>
                <select
                  id="priority"
                  className={`form-select ${errorField === 'priority' ? 'form-input--error' : ''}`}
                  value={priority}
                  onChange={(e) => {
                    setPriority(e.target.value as 'low' | 'medium' | 'high');
                    if (errorField === 'priority') {
                      setError('');
                      setErrorField(null);
                    }
                  }}
                >
                  <option value="" disabled>
                    Seleccionar prioridad
                  </option>
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="project">Proyecto</label>
              <select
                id="project"
                className="form-select"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
              >
                {allProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* ── Personas ─────────────────────────────────────────── */}
            <SectionTitle title="Personas" />

            <div className="form-group">
              <label>Asignados</label>
              <UserCombobox
                users={allUsers}
                selectedIds={assigneeIds}
                onChange={setAssigneeIds}
                placeholder="Seleccionar asignados..."
              />
            </div>

            <div className="form-group">
              <label>Observadores</label>
              <UserCombobox
                users={allUsers}
                selectedIds={observerIds}
                onChange={setObserverIds}
                placeholder="Seleccionar observadores..."
              />
            </div>

            {/* ── Clasificación ────────────────────────────────────── */}
            <SectionTitle title="Clasificación" />

            <div className="form-group">
              <label>Etiquetas</label>
              <TagCombobox
                tags={allTags}
                selectedIds={tagIds}
                onChange={setTagIds}
              />
            </div>

            {/* ── Ubicación ────────────────────────────────────────── */}
            <SectionTitle title="Ubicación" />

            <div className="form-group" ref={locationRef}>
              <label>Detalles de localización</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Ej: Nivel 7 - eje B2"
                  value={locationDescription}
                  onChange={(e) => setLocationDescription(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleGetLocation}
                  disabled={isLocating}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {isLocating ? (
                    <span className="loading-spinner" style={{ width: 14, height: 14 }} />
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  )}
                  Mi Ubicación
                </button>
              </div>

              {/* Mini-map */}
              <div
                style={{
                  marginTop: 10,
                  marginBottom: 8,
                  borderRadius: 8,
                  outline: errorField === 'location' ? '2px solid #EF4444' : 'none',
                  outlineOffset: 2,
                }}
              >
                <MiniMap
                  coordinates={coordinates}
                  onChange={(coords) => {
                    setCoordinates(coords);
                    if (errorField === 'location') {
                      setError('');
                      setErrorField(null);
                    }
                  }}
                  height={200}
                />
              </div>

              {coordinates && (
                <div style={{ marginTop: 4, fontSize: '0.75rem', color: '#22C55E', fontWeight: 500 }}>
                  📍 {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                </div>
              )}
              {!coordinates && (
                <p
                  style={{
                    marginTop: 6,
                    fontSize: '0.75rem',
                    color: errorField === 'location' ? '#EF4444' : '#94A3B8',
                    fontWeight: errorField === 'location' ? 600 : 400,
                  }}
                >
                  Haz clic en el mapa para seleccionar la ubicación o usa el botón Mi Ubicación
                </p>
              )}
            </div>

            {/* ── Vencimiento ──────────────────────────────────────── */}
            <SectionTitle title="Vencimiento" />

            <div className="form-group" ref={dueDateRef}>
              <label htmlFor="dueDate">Fecha de vencimiento *</label>
              <input
                id="dueDate"
                className={`form-input ${errorField === 'dueDate' ? 'form-input--error' : ''}`}
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errorField === 'dueDate') {
                    setError('');
                    setErrorField(null);
                  }
                }}
              />
            </div>

            {/* ── Evidencia ────────────────────────────────────────── */}
            <SectionTitle title="Evidencia" />

            <div className="form-group">
              <label>Archivos adjuntos (opcional)</label>

              {/* Dropzone */}
              <div
                className={`dropzone ${isDragging ? 'dropzone--active' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }}
              >
                <svg className="dropzone__icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <p className="dropzone__text">
                  <strong>Arrastra archivos aquí</strong> o haz clic para buscarlos
                </p>
                <p className="dropzone__hint">
                  {mediaTab === 'media'
                    ? 'Imágenes y vídeos (JPG, PNG, MP4…)'
                    : 'Documentos (PDF, DOC, XLS…)'}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={mediaTab === 'media' ? 'image/*,video/*' : '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv'}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </div>

              {/* Tabs */}
              <div className="filetabs">
                <button
                  type="button"
                  className={`filetabs__tab ${mediaTab === 'media' ? 'filetabs__tab--active' : ''}`}
                  onClick={() => setMediaTab('media')}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  Imágenes y vídeos
                  {mediaFiles.length > 0 && <span className="filetabs__count">{mediaFiles.length}</span>}
                </button>
                <button
                  type="button"
                  className={`filetabs__tab ${mediaTab === 'docs' ? 'filetabs__tab--active' : ''}`}
                  onClick={() => setMediaTab('docs')}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="9" y1="13" x2="15" y2="13" />
                    <line x1="9" y1="17" x2="15" y2="17" />
                  </svg>
                  Documentos
                  {docFiles.length > 0 && <span className="filetabs__count">{docFiles.length}</span>}
                </button>
              </div>

              {/* File list for active tab */}
              {tabFiles.length > 0 ? (
                <ul className="filelist">
                  {tabFiles.map((f, i) => (
                    <li key={`${f.name}_${f.size}_${i}`} className="filelist__item">
                      <span className="filelist__icon">{isMediaFile(f) ? (f.type.startsWith('video') ? '🎬' : '🖼️') : '📄'}</span>
                      <span className="filelist__name" title={f.name}>{f.name}</span>
                      <span className="filelist__size">{formatBytes(f.size)}</span>
                      <button
                        type="button"
                        className="filelist__remove"
                        onClick={(e) => { e.stopPropagation(); removeFile(f); }}
                        aria-label={`Quitar ${f.name}`}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="filelist__empty">
                  {mediaTab === 'media'
                    ? 'No hay imágenes ni vídeos adjuntos.'
                    : 'No hay documentos adjuntos.'}
                </p>
              )}
            </div>
          </div>

          <div className={isEmbedded ? '' : 'modal-footer'}>
            <button type="button" className="btn btn-ghost" onClick={handleClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="loading-spinner" />
                  Creando...
                </>
              ) : (
                'Crear Incidencia'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
