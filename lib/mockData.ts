import {
  Incident,
  DashboardStats,
  User,
  Tag,
  TeamMemberStats,
  MonthlyTrend,
  TypeRisk,
  LocationStat,
  DateRange,
} from './types';
import rawData from '@/incidents.mock.json';

const incidentsData = rawData as Incident[];
const NOW = new Date('2026-06-12');

export function getAllIncidents(): Incident[] {
  return incidentsData;
}

export function filterIncidentsByDate(
  incidents: Incident[],
  range: DateRange
): Incident[] {
  // Use real current date for filtering relative presets
  const now = new Date();

  let start: Date | null = null;
  let end: Date | null = null;

  switch (range.preset) {
    case 'today': {
      const y = now.getFullYear();
      const m = now.getMonth();
      const d = now.getDate();
      start = new Date(Date.UTC(y, m, d, 0, 0, 0, 0));
      end = new Date(Date.UTC(y, m, d, 23, 59, 59, 999));
      break;
    }
    case '30d':
      start = new Date(now);
      start.setDate(start.getDate() - 30);
      break;
    case '3m':
      start = new Date(now);
      start.setMonth(start.getMonth() - 3);
      break;
    case 'custom':
      // Parse dates in UTC to match toISOString() consistency
      start = range.startDate ? new Date(range.startDate + 'T00:00:00.000Z') : null;
      end = range.endDate ? new Date(range.endDate + 'T23:59:59.999Z') : null;
      break;
    case 'all':
    default:
      return incidents;
  }

  return incidents.filter((inc) => {
    const created = new Date(inc.createdAt);
    if (start && created < start) return false;
    if (end && created > end) return false;
    return true;
  });
}

export function getIncidentById(id: string): Incident | undefined {
  return incidentsData.find((i) => i.id === id);
}

// ── Reference data ──────────────────────────────────────────────────────────

export function getAllUsers(): User[] {
  const map = new Map<string, User>();
  incidentsData.forEach((inc) => {
    [inc.owner, ...inc.assignees, ...inc.observers, inc.whatsappOwner]
      .filter(Boolean)
      .forEach((u) => {
        if (u && !map.has(u.id))
          map.set(u.id, {
            id: u.id,
            name: u.name,
            email: u.email,
            avatarUrl: u.avatarUrl,
          });
      });
  });
  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export function getAllTags(): Tag[] {
  const map = new Map<string, Tag>();
  incidentsData.forEach((inc) =>
    inc.tags.forEach((t) => map.set(t.id, t))
  );
  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export function getAllProjects(): { id: string; name: string }[] {
  const map = new Map<string, { id: string; name: string }>();
  incidentsData.forEach((inc) => map.set(inc.project.id, inc.project));
  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

// ── Dashboard computations ──────────────────────────────────────────────────

export function computeDashboardStats(data: Incident[] = incidentsData): DashboardStats {
  const byStatus = { open: 0, on_pause: 0, closed: 0 };
  const byPriority = { low: 0, medium: 0, high: 0 };
  const byType: Record<string, number> = {};
  const byProject: Record<string, number> = {};

  data.forEach((inc) => {
    byStatus[inc.status]++;
    byPriority[inc.priority]++;
    byType[inc.type.name] = (byType[inc.type.name] || 0) + 1;
    byProject[inc.project.name] =
      (byProject[inc.project.name] || 0) + 1;
  });

  const closedIncidents = data.filter(
    (i) => i.status === 'closed'
  );
  const closedRate =
    data.length > 0
      ? closedIncidents.length / data.length
      : 0;

  const resolutionDays = closedIncidents
    .map((i) => {
      const created = new Date(i.createdAt);
      const closed = i.closingDate
        ? new Date(i.closingDate)
        : new Date(i.updatedAt);
      return (closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
    })
    .filter((d) => d > 0);

  const avgResolutionDays =
    resolutionDays.length > 0
      ? resolutionDays.reduce((a, b) => a + b, 0) / resolutionDays.length
      : 0;

  // ── Team Performance ──────────────────────────────────────────────────
  const teamMap = new Map<
    string,
    {
      name: string;
      email: string;
      avatarUrl: string;
      reported: number;
      assigned: number;
      resolved: number;
      currentWorkload: number;
      totalResolutionDays: number;
      closedCount: number;
    }
  >();

  // Helper to ensure a person entry exists
  const ensurePerson = (user: User) => {
    if (!teamMap.has(user.name)) {
      teamMap.set(user.name, {
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        reported: 0,
        assigned: 0,
        resolved: 0,
        currentWorkload: 0,
        totalResolutionDays: 0,
        closedCount: 0,
      });
    }
    return teamMap.get(user.name)!;
  };

  data.forEach((inc) => {
    // Owner reported
    if (inc.owner) {
      const ownerEntry = ensurePerson(inc.owner);
      ownerEntry.reported++;
      if (inc.status !== 'closed') ownerEntry.currentWorkload++;
    }

    // Assignees
    inc.assignees.forEach((a) => {
      const entry = ensurePerson(a);
      entry.assigned++;
      if (inc.status !== 'closed') entry.currentWorkload++;
      if (inc.status === 'closed') {
        entry.resolved++;
        const days =
          (new Date(inc.closingDate || inc.updatedAt).getTime() -
            new Date(inc.createdAt).getTime()) /
          (1000 * 60 * 60 * 24);
        entry.totalResolutionDays += days > 0 ? days : 0;
        entry.closedCount++;
      }
    });
  });

  const teamPerformance: TeamMemberStats[] = Array.from(teamMap.values())
    .map((t) => ({
      name: t.name,
      email: t.email,
      avatarUrl: t.avatarUrl,
      reported: t.reported,
      assigned: t.assigned,
      resolved: t.resolved,
      currentWorkload: t.currentWorkload,
      avgResolutionDays:
        t.closedCount > 0
          ? Math.round((t.totalResolutionDays / t.closedCount) * 10) / 10
          : 0,
    }))
    .sort((a, b) => b.reported - a.reported);

  // ── Monthly Trends ────────────────────────────────────────────────────
  const monthMap = new Map<string, MonthlyTrend>();
  data.forEach((inc) => {
    const d = new Date(inc.createdAt);
    const key =
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    if (!monthMap.has(key)) {
      monthMap.set(key, { month: key, total: 0, high: 0, closed: 0 });
    }
    const m = monthMap.get(key)!;
    m.total++;
    if (inc.priority === 'high') m.high++;
    if (inc.status === 'closed') m.closed++;
  });
  const monthlyTrends: MonthlyTrend[] = Array.from(monthMap.values()).sort(
    (a, b) => a.month.localeCompare(b.month)
  );

  // ── Type Risk ─────────────────────────────────────────────────────────
  const typeMap = new Map<string, TypeRisk>();
  data.forEach((inc) => {
    const name = inc.type.name;
    if (!typeMap.has(name)) {
      typeMap.set(name, {
        name,
        total: 0,
        high: 0,
        open: 0,
        highRate: 0,
        openRate: 0,
      });
    }
    const t = typeMap.get(name)!;
    t.total++;
    if (inc.priority === 'high') t.high++;
    if (inc.status !== 'closed') t.open++;
  });
  const typeRisk: TypeRisk[] = Array.from(typeMap.values())
    .map((t) => ({
      ...t,
      highRate: t.total > 0 ? t.high / t.total : 0,
      openRate: t.total > 0 ? t.open / t.total : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // ── Location Heatmap ──────────────────────────────────────────────────
  const locMap = new Map<string, LocationStat>();
  data.forEach((inc) => {
    const zone = inc.locationDescription.split(' - ')[0] || inc.locationDescription || 'Sin ubicación';
    if (!locMap.has(zone)) {
      locMap.set(zone, { zone, total: 0, high: 0 });
    }
    const l = locMap.get(zone)!;
    l.total++;
    if (inc.priority === 'high') l.high++;
  });
  const locationHeatmap: LocationStat[] = Array.from(locMap.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  // ── Risk Indicators ───────────────────────────────────────────────────
  const overdueCount = data.filter(
    (i) => i.dueDate && i.status !== 'closed' && new Date(i.dueDate) < NOW
  ).length;
  const approvalCount = data.filter((i) => i.approval).length;
  const approvalRate =
    data.length > 0
      ? Math.round((approvalCount / data.length) * 100)
      : 0;
  const highCount = byPriority.high;
  const highRate =
    data.length > 0
      ? Math.round((highCount / data.length) * 100)
      : 0;

  return {
    total: data.length,
    byStatus,
    byPriority,
    byType,
    byProject,
    openUrgent: data.filter(
      (i) => i.status !== 'closed' && i.priority === 'high'
    ).length,
    closedRate: Math.round(closedRate * 100),
    avgResolutionDays: Math.round(avgResolutionDays * 10) / 10,
    teamPerformance,
    monthlyTrends,
    typeRisk,
    locationHeatmap,
    overdueCount,
    approvalRate,
    highRate,
  };
}
