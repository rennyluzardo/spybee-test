'use client';

export default function Header({
  title,
  onMenuToggle,
  onNewIncident,
  selectionMode,
}: {
  title: string;
  onMenuToggle: () => void;
  onNewIncident?: () => void;
  selectionMode?: boolean;
}) {
  const isMapPage = title === 'Mapa de Incidencias';

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={onMenuToggle} aria-label="Toggle menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <h1 className="page-title">{title}</h1>
      </div>
      <div className="header-right">
        {isMapPage && (
          <button
            className={`btn btn-sm ${selectionMode ? 'btn-danger' : 'btn-primary'}`}
            onClick={onNewIncident}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {selectionMode ? 'Cancelar' : 'Nueva Incidencia'}
          </button>
        )}
      </div>
    </header>
  );
}
