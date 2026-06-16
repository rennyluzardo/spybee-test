'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Sidebar from './Sidebar';
import Header from './Header';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Mapa de Incidencias',
  '/dashboard': 'Dashboard de Incidencias',
  '/incidents/new': 'Nueva Incidencia',
};

export default function AppShell({
  children,
  currentPath,
  onNewIncident,
  selectionMode,
}: {
  children: React.ReactNode;
  currentPath: string;
  onNewIncident?: () => void;
  selectionMode?: boolean;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const title = PAGE_TITLES[currentPath] || 'Spybee Incidencias';

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="app-main">
        <Header
          title={title}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          onNewIncident={onNewIncident}
          selectionMode={selectionMode}
        />
        <div className="app-content">{children}</div>
      </main>
    </div>
  );
}
