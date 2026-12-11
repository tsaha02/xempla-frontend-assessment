import type {
  ActivityStatusFilter,
  DailyWorkOrderCount,
  DashboardData,
  RecentActivity,
} from "./types";

/**
 * Pure dashboard rules and formatting. No React, so web and mobile share them.
 */

// ---------- Dates ----------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Splits "2026-12-06" into numbers WITHOUT `new Date("2026-12-06")`.
 * Edge case: `new Date("2026-12-06")` is read as UTC midnight, so for a user
 * in a timezone behind UTC (e.g. the US) it shows as 05 Dec. Reading the
 * parts directly always gives the date that was sent.
 */
function parseIsoDate(isoDate: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  return { year, month, day };
}

/** "2026-12-06" → "06 Dec" (chart axis label, as written in the doc). */
export function formatShortDate(isoDate: string): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return isoDate; // show the raw value rather than "Invalid Date"
  return `${String(parts.day).padStart(2, "0")} ${MONTHS[parts.month - 1]}`;
}

/** "2026-12-06" → "06 Dec 2026" (activity list). */
export function formatLongDate(isoDate: string): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return isoDate;
  return `${formatShortDate(isoDate)} ${parts.year}`;
}

// ---------- Chart data ----------

/**
 * Oldest → newest, so the line reads left to right even if the API
 * returns days in a different order. Returns a NEW array (sort() mutates).
 * Values are never changed, only the order.
 * ISO dates sort correctly as plain strings.
 */
export function sortByDateAscending(points: DailyWorkOrderCount[]): DailyWorkOrderCount[] {
  return [...points].sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Recent activities ----------

export function filterActivities(
  activities: RecentActivity[],
  statusFilter: ActivityStatusFilter,
): RecentActivity[] {
  if (statusFilter === "All") return activities;
  return activities.filter((activity) => activity.status === statusFilter);
}

/** Newest first. Same date → higher id (more recent entry) first, so order is stable. */
export function sortActivitiesNewestFirst(activities: RecentActivity[]): RecentActivity[] {
  return [...activities].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export function countActivitiesByStatus(
  activities: RecentActivity[],
  statusFilter: ActivityStatusFilter,
): number {
  return filterActivities(activities, statusFilter).length;
}

// ---------- KPI cards ----------

export type KpiTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface Kpi {
  key: keyof DashboardData;
  label: string;
  value: number;
  tone: KpiTone;
}

/** The five KPI cards, in display order. Both web and mobile render this list. */
export function getKpis(data: DashboardData): Kpi[] {
  return [
    { key: "total_assets", label: "Total Assets", value: data.total_assets, tone: "neutral" },
    { key: "active_work_orders", label: "Active Work Orders", value: data.active_work_orders, tone: "info" },
    { key: "completed_work_orders", label: "Completed Work Orders", value: data.completed_work_orders, tone: "success" },
    { key: "pending_work_orders", label: "Pending Work Orders", value: data.pending_work_orders, tone: "warning" },
    // Critical alerts only look alarming when there actually are some.
    { key: "critical_alerts", label: "Critical Alerts", value: data.critical_alerts, tone: data.critical_alerts > 0 ? "danger" : "neutral" },
  ];
}

/**
 * Is this a usable count? Guards against missing or broken values from the API
 * (null, undefined, NaN, negative), which TypeScript can't check at runtime.
 */
export function isValidCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/**
 * 1250 → "1,250". Edge case: a missing or broken value from the API
 * (null, NaN, negative) shows "—" instead of "NaN" or a wrong number.
 */
export function formatCount(value: number | null | undefined): string {
  if (!isValidCount(value)) return "—";
  return Math.round(value).toLocaleString("en-IN");
}
