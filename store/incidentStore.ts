import { create } from 'zustand';
import { Incident, CreateIncidentPayload, Priority, Status } from '@/lib/types';

interface IncidentFilter {
  search: string;
  priority: Priority | 'all';
  status: Status | 'all';
  type: string;
}

interface IncidentState {
  incidents: Incident[];
  initialized: boolean;
  selectedIncident: Incident | null;
  filters: IncidentFilter;
  isFormOpen: boolean;
  formPosition: { lat: number; lng: number } | null;
  showDashboard: boolean;

  // Actions
  initialize: (data: Incident[]) => void;
  setIncidents: (incidents: Incident[]) => void;
  selectIncident: (incident: Incident | null) => void;
  setFilter: (key: keyof IncidentFilter, value: string) => void;
  openForm: (position: { lat: number; lng: number }) => void;
  closeForm: () => void;
  createIncident: (payload: CreateIncidentPayload) => void;
  toggleDashboard: () => void;
  getFilteredIncidents: () => Incident[];
  getIncidentsByStatus: (status: Status) => Incident[];
  getIncidentsByPriority: (priority: Priority) => Incident[];
}

export const useIncidentStore = create<IncidentState>((set, get) => ({
  incidents: [],
  initialized: false,
  selectedIncident: null,
  filters: {
    search: '',
    priority: 'all',
    status: 'all',
    type: '',
  },
  isFormOpen: false,
  formPosition: null,
  showDashboard: false,

  initialize: (data) =>
    set((state) => {
      if (state.initialized) return state;
      return { incidents: data, initialized: true };
    }),

  setIncidents: (incidents) => set({ incidents }),

  selectIncident: (incident) => set({ selectedIncident: incident }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  openForm: (position) => set({ isFormOpen: true, formPosition: position }),

  closeForm: () => set({ isFormOpen: false, formPosition: null }),

  createIncident: (payload) => {
    const state = get();
    const newIncident: Incident = {
      id: `inc_${Date.now()}`,
      sequenceId: String(state.incidents.length + 1).padStart(4, '0'),
      order: state.incidents.length + 1,
      title: payload.title,
      description: payload.description,
      type: {
        id: `type_${payload.type}`,
        key: payload.type,
        name: payload.type,
        name_en: payload.type,
      },
      priority: payload.priority,
      status: 'open',
      approval: false,
      project: payload.project,
      owner: {
        id: 'user_me',
        name: 'Usuario Actual',
        email: 'user@constructora.com',
        avatarUrl: 'https://i.pravatar.cc/150?u=me',
      },
      whatsappOwner: payload.whatsappOwner,
      assignees: payload.assignees,
      observers: payload.observers,
      coordinates: payload.coordinates,
      locationDescription: payload.locationDescription,
      dueDate: payload.dueDate,
      closingDate: null,
      media: payload.media,
      tags: payload.tags,
      deleted: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({
      incidents: [newIncident, ...state.incidents],
      isFormOpen: false,
      formPosition: null,
    }));
  },

  toggleDashboard: () =>
    set((state) => ({ showDashboard: !state.showDashboard })),

  getFilteredIncidents: () => {
    const { incidents, filters } = get();
    return incidents.filter((inc) => {
      if (filters.search && !inc.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.priority !== 'all' && inc.priority !== filters.priority) return false;
      if (filters.status !== 'all' && inc.status !== filters.status) return false;
      if (filters.type && inc.type.key !== filters.type) return false;
      return true;
    });
  },

  getIncidentsByStatus: (status) =>
    get().incidents.filter((i) => i.status === status),

  getIncidentsByPriority: (priority) =>
    get().incidents.filter((i) => i.priority === priority),
}));
