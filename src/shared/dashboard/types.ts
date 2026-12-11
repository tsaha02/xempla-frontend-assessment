/**
 * Dashboard domain types. Plain TypeScript, shared by web and React Native.
 */

export const ACTIVITY_STATUSES = ["Open", "Pending", "Completed"] as const;
export type ActivityStatus = (typeof ACTIVITY_STATUSES)[number];
export type ActivityStatusFilter = ActivityStatus | "All";

export interface WorkOrderSummaryItem {
  status: ActivityStatus;
  count: number;
}

export interface RecentActivity {
  id: number;
  title: string;
  status: ActivityStatus;
  date: string; // ISO date "YYYY-MM-DD"
}

// Shape of the supplied dashboardData object.
export interface DashboardData {
  facility_name: string;
  total_assets: number;
  active_work_orders: number;
  completed_work_orders: number;
  pending_work_orders: number;
  critical_alerts: number;
  work_order_summary: WorkOrderSummaryItem[];
  recent_activities: RecentActivity[];
}

// One row of the date-wise line graph table.
export interface DailyWorkOrderCount {
  date: string; // ISO date "YYYY-MM-DD" (sortable, no timezone problems)
  created_work_orders: number;
  completed_work_orders: number;
}

// What the mock API returns: the dashboard data plus the graph data.
export interface DashboardResponse extends DashboardData {
  daily_work_orders: DailyWorkOrderCount[];
}
