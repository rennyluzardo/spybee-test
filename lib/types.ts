export interface IncidentType {
  id: string;
  key: string;
  name: string;
  name_en: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
}

export interface Media {
  id: string;
  name: string;
  type: 'image' | 'video' | 'document';
  format: string;
  size: number;
  status: string;
  url: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Incident {
  id: string;
  sequenceId: string;
  order: number;
  title: string;
  description: string;
  type: IncidentType;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'on_pause' | 'closed';
  approval: boolean;
  project: {
    id: string;
    name: string;
  };
  owner: User;
  whatsappOwner: User | null;
  assignees: User[];
  observers: User[];
  coordinates: {
    lat: number;
    lng: number;
  };
  locationDescription: string;
  dueDate: string | null;
  closingDate: string | null;
  media: Media[];
  tags: Tag[];
  deleted: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIncidentPayload {
  title: string;
  description: string;
  type: string;
  priority: 'low' | 'medium' | 'high';
  project: { id: string; name: string };
  coordinates: { lat: number; lng: number };
  locationDescription: string;
  media: Media[];
  assignees: User[];
  observers: User[];
  tags: Tag[];
  dueDate: string | null;
  whatsappOwner: User | null;
}

export type Priority = 'low' | 'medium' | 'high';
export type Status = 'open' | 'on_pause' | 'closed';

export type DateRangePreset = 'all' | 'today' | '30d' | '3m' | 'custom';

export interface DateRange {
  preset: DateRangePreset;
  startDate: string | null;
  endDate: string | null;
}

export interface TeamMemberStats {
  name: string;
  email: string;
  avatarUrl: string;
  reported: number;
  assigned: number;
  resolved: number;
  currentWorkload: number;
  avgResolutionDays: number;
}

export interface MonthlyTrend {
  month: string;
  total: number;
  high: number;
  closed: number;
}

export interface TypeRisk {
  name: string;
  total: number;
  high: number;
  open: number;
  highRate: number;
  openRate: number;
}

export interface LocationStat {
  zone: string;
  total: number;
  high: number;
}

export interface DashboardStats {
  total: number;
  byStatus: Record<Status, number>;
  byPriority: Record<Priority, number>;
  byType: Record<string, number>;
  byProject: Record<string, number>;
  openUrgent: number;
  closedRate: number;
  avgResolutionDays: number;
  // New sections
  teamPerformance: TeamMemberStats[];
  monthlyTrends: MonthlyTrend[];
  typeRisk: TypeRisk[];
  locationHeatmap: LocationStat[];
  overdueCount: number;
  approvalRate: number;
  highRate: number;
}
